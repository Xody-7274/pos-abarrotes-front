import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { tamanoLegible } from '../../core/dinero';
import { RespuestaCorreo } from '../../core/models';
import { IconoComponent } from '../../shared/icono.component';

@Component({
  selector: 'app-correo',
  imports: [ReactiveFormsModule, IconoComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './correo.component.html',
})
export class CorreoComponent {
  private readonly api = inject(ApiService);

  protected readonly form = inject(FormBuilder).nonNullable.group({
    destinatario: ['', [Validators.required, Validators.email]],
    asunto: ['', [Validators.required, Validators.maxLength(150)]],
    mensaje: ['', Validators.required],
  });

  protected readonly adjunto = signal<File | null>(null);
  protected readonly enviando = signal(false);
  protected readonly respuesta = signal<RespuestaCorreo | null>(null);
  protected readonly tamano = tamanoLegible;

  protected invalido(nombre: 'destinatario' | 'asunto' | 'mensaje'): boolean {
    const c = this.form.controls[nombre];
    return c.invalid && (c.touched || c.dirty);
  }

  protected alElegir(evento: Event): void {
    const entrada = evento.target as HTMLInputElement;
    this.adjunto.set(entrada.files?.[0] ?? null);
    entrada.value = '';
  }

  protected enviar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { destinatario, asunto, mensaje } = this.form.getRawValue();
    this.enviando.set(true);
    this.respuesta.set(null);
    this.api.enviarCorreo(destinatario, asunto, mensaje, this.adjunto()).subscribe({
      next: (r) => {
        this.enviando.set(false);
        this.respuesta.set(r);
        this.form.reset();
        this.adjunto.set(null);
      },
      error: () => this.enviando.set(false),
    });
  }
}
