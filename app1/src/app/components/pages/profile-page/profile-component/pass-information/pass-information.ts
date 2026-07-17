import { Component, signal, computed, inject } from '@angular/core';
import { PasswordModule } from 'primeng/password';
import { FloatLabelModule } from 'primeng/floatlabel';
import { FormsModule } from '@angular/forms';
import { LoginService } from '../../../../../services/login.service';

type FormKeys = 'current' | 'new' | 'confirm';

@Component({
  selector: 'app-pass-information',
  imports: [PasswordModule, FloatLabelModule, FormsModule],
  templateUrl: './pass-information.html',
  styleUrls: ['./pass-information.scss'],
})
export class PassInformation {
  private loginService = inject(LoginService);

  fields: { id: FormKeys; label: string }[] = [
    { id: 'current', label: 'Current Password:' },
    { id: 'new', label: 'New Password:' },
    { id: 'confirm', label: 'Confirm New Password:' },
  ];

  formState = {
    current: signal(''),
    new: signal(''),
    confirm: signal(''),
  };
  isNewPassDifferent = computed(() => this.formState.new() !== this.formState.current());
  isCorrect = computed(() => this.formState.new() === this.formState.confirm());
  isMinLengthValid = computed(() => this.formState.new().length >= 8);
  isFormValid = computed(
    () =>
      this.formState.current() !== '' &&
      this.isCorrect() &&
      this.isMinLengthValid() &&
      this.formState.new() !== this.formState.current()
  );

  changePassword() {
    if (!this.isFormValid()) return;

    const result = this.loginService.changePassword(this.formState.current(), this.formState.new());

    if (result.success) {
      this.formState.current.set('');
      this.formState.new.set('');
      this.formState.confirm.set('');
    } else {
      console.error(result.message);
    }
  }
}
