import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-status-message',
  imports: [],
  templateUrl: './status-message.html',
  styleUrl: './status-message.scss',
})
export class StatusMessage {
  readonly message = input.required<string>();
  readonly title = input.required<string>();
  readonly variant = input<'error' | 'info' | 'success'>('info');
  readonly role = computed(() => (this.variant() === 'error' ? 'alert' : 'status'));
}
