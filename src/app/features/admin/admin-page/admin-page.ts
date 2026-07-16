import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import {
  ConsentDecisionRequest,
  IntakeQuestionResponse,
  SubmitIntakeAnswersRequest,
  SubmittedMultiAnswerRequest,
  SubmittedSingleAnswerRequest,
  UpsertUserConsentsRequest,
} from '../../../core/api/models/generated';
import { getApiErrorMessage } from '../../../core/api/core/api-user-message';
import { IntakeService } from '../../../core/api/services/intake.service';
import { MeService } from '../../../core/api/services/me.service';
import { NavigationItem } from '../../../core/navigation/navigation-item';
import { StatusMessage } from '../../../shared/ui/status-message/status-message';

interface IntakeQuestionsState {
  readonly data: IntakeQuestionResponse[];
  readonly errorMessage: string | null;
  readonly status: 'loading' | 'success' | 'error';
}

interface SubmissionState {
  readonly errorMessage: string | null;
  readonly status: 'idle' | 'loading' | 'success' | 'error';
}

interface SingleAnswerDraft {
  readonly booleanValue: boolean | null;
  readonly freeTextValue: string;
  readonly optionId: string | null;
}

interface ConsentDraft {
  readonly consentType: string;
  readonly privacyPolicyId: string;
  readonly isGranted: boolean;
  readonly source: string;
}

@Component({
  selector: 'app-admin-page',
  imports: [StatusMessage],
  templateUrl: './admin-page.html',
  styleUrl: './admin-page.scss',
})
export class AdminPage implements OnInit {
  readonly #destroyRef = inject(DestroyRef);
  readonly #intakeService = inject(IntakeService);
  readonly #meService = inject(MeService);
  readonly #route = inject(ActivatedRoute);
  readonly #questionsState = signal<IntakeQuestionsState>({
    data: [],
    errorMessage: null,
    status: 'loading',
  });
  readonly #intakeSubmissionState = signal<SubmissionState>({
    errorMessage: null,
    status: 'idle',
  });
  readonly #consentSubmissionState = signal<SubmissionState>({
    errorMessage: null,
    status: 'idle',
  });
  readonly #singleAnswers = signal<Record<string, SingleAnswerDraft>>({});
  readonly #multiAnswers = signal<Record<string, string[]>>({});
  readonly #consentDraft = signal<ConsentDraft>({
    consentType: '',
    privacyPolicyId: '',
    isGranted: false,
    source: 'portfolio-admin',
  });

  readonly section = computed(() => this.#route.snapshot.data['navigationItem'] as NavigationItem);
  readonly questionsState = this.#questionsState.asReadonly();
  readonly intakeSubmissionState = this.#intakeSubmissionState.asReadonly();
  readonly consentSubmissionState = this.#consentSubmissionState.asReadonly();
  readonly consentDraft = this.#consentDraft.asReadonly();

  ngOnInit(): void {
    this.#intakeService
      .getQuestions()
      .pipe(takeUntilDestroyed(this.#destroyRef))
      .subscribe({
        next: (questions) => {
          this.#questionsState.set({
            data: questions,
            errorMessage: null,
            status: 'success',
          });
        },
        error: (error: unknown) => {
          this.#questionsState.set({
            data: [],
            errorMessage: getApiErrorMessage(error, 'Unable to load intake questions right now.'),
            status: 'error',
          });
        },
      });
  }

  updateFreeText(questionId: string, value: string): void {
    this.#singleAnswers.update((drafts) => ({
      ...drafts,
      [questionId]: {
        ...this.#getSingleAnswer(questionId),
        freeTextValue: value,
      },
    }));
  }

  updateBooleanValue(questionId: string, value: boolean): void {
    this.#singleAnswers.update((drafts) => ({
      ...drafts,
      [questionId]: {
        ...this.#getSingleAnswer(questionId),
        booleanValue: value,
      },
    }));
  }

  updateOptionId(questionId: string, optionId: string): void {
    this.#singleAnswers.update((drafts) => ({
      ...drafts,
      [questionId]: {
        ...this.#getSingleAnswer(questionId),
        optionId,
      },
    }));
  }

  toggleMultiOption(questionId: string, optionId: string, checked: boolean): void {
    const current = this.#multiAnswers()[questionId] ?? [];
    const next = checked ? [...current, optionId] : current.filter((value) => value !== optionId);

    this.#multiAnswers.update((drafts) => ({
      ...drafts,
      [questionId]: next,
    }));
  }

  updateConsentField(field: keyof ConsentDraft, value: boolean | string): void {
    this.#consentDraft.update((draft) => ({
      ...draft,
      [field]: value,
    }));
  }

  submitIntakeAnswers(): void {
    const payload = this.#buildIntakePayload(this.#questionsState().data);

    this.#intakeSubmissionState.set({
      errorMessage: null,
      status: 'loading',
    });

    this.#intakeService
      .submitAnswers(payload)
      .pipe(takeUntilDestroyed(this.#destroyRef))
      .subscribe({
        next: () => {
          this.#intakeSubmissionState.set({
            errorMessage: null,
            status: 'success',
          });
        },
        error: (error: unknown) => {
          this.#intakeSubmissionState.set({
            errorMessage: getApiErrorMessage(error, 'Unable to submit intake answers right now.'),
            status: 'error',
          });
        },
      });
  }

  submitConsent(): void {
    const draft = this.#consentDraft();
    const consent: ConsentDecisionRequest = {
      consentType: draft.consentType,
      privacyPolicyId: draft.privacyPolicyId,
      isGranted: draft.isGranted,
      source: draft.source || null,
    };
    const payload: UpsertUserConsentsRequest = {
      consents: [consent],
    };

    this.#consentSubmissionState.set({
      errorMessage: null,
      status: 'loading',
    });

    this.#meService
      .saveConsents(payload)
      .pipe(takeUntilDestroyed(this.#destroyRef))
      .subscribe({
        next: () => {
          this.#consentSubmissionState.set({
            errorMessage: null,
            status: 'success',
          });
        },
        error: (error: unknown) => {
          this.#consentSubmissionState.set({
            errorMessage: getApiErrorMessage(error, 'Unable to save consents right now.'),
            status: 'error',
          });
        },
      });
  }

  singleAnswerValue(questionId: string): SingleAnswerDraft {
    return this.#getSingleAnswer(questionId);
  }

  multiAnswerValue(questionId: string): readonly string[] {
    return this.#multiAnswers()[questionId] ?? [];
  }

  isMultiChoiceQuestion(question: IntakeQuestionResponse): boolean {
    return question.inputType.toLowerCase().includes('multi');
  }

  isBooleanQuestion(question: IntakeQuestionResponse): boolean {
    const inputType = question.inputType.toLowerCase();
    return inputType.includes('bool') || inputType.includes('toggle') || inputType.includes('switch');
  }

  isSingleChoiceQuestion(question: IntakeQuestionResponse): boolean {
    return !this.isMultiChoiceQuestion(question) && !this.isBooleanQuestion(question) && question.options.length > 0;
  }

  #buildIntakePayload(questions: IntakeQuestionResponse[]): SubmitIntakeAnswersRequest {
    const singleAnswers: SubmittedSingleAnswerRequest[] = [];
    const multiAnswers: SubmittedMultiAnswerRequest[] = [];

    for (const question of questions) {
      if (this.isMultiChoiceQuestion(question)) {
        const optionIds = this.multiAnswerValue(question.id);

        if (optionIds.length > 0) {
          multiAnswers.push({
            questionId: question.id,
            optionIds: [...optionIds],
          });
        }

        continue;
      }

      const answer = this.singleAnswerValue(question.id);

      if (
        answer.optionId === null &&
        answer.freeTextValue.trim().length === 0 &&
        answer.booleanValue === null
      ) {
        continue;
      }

      singleAnswers.push({
        questionId: question.id,
        optionId: answer.optionId,
        freeTextValue: answer.freeTextValue.trim().length > 0 ? answer.freeTextValue.trim() : null,
        booleanValue: answer.booleanValue,
      });
    }

    return {
      singleAnswers,
      multiAnswers,
    };
  }

  #getSingleAnswer(questionId: string): SingleAnswerDraft {
    return (
      this.#singleAnswers()[questionId] ?? {
        booleanValue: null,
        freeTextValue: '',
        optionId: null,
      }
    );
  }
}
