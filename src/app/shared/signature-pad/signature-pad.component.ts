import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, ElementRef, EventEmitter, Output, ViewChild } from '@angular/core';
import SignaturePad from 'signature_pad';

@Component({
  selector: 'app-signature-pad',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './signature-pad.component.html',
  styleUrls: ['./signature-pad.component.scss']
})
export class SignaturePadComponent implements AfterViewInit{

  @ViewChild('canvas') canvas!: ElementRef<HTMLCanvasElement>;
  @Output() signatureChange = new EventEmitter<string>();

  private pad!: SignaturePad;
  preview: string | null = null;

  ngAfterViewInit(): void {
    // const canvas = this.canvas.nativeElement;

    // const ratio = Math.max(window.devicePixelRatio || 1, 1);
    // canvas.width = canvas.offsetWidth * ratio;
    // canvas.height = canvas.offsetHeight * ratio;
    // canvas.getContext('2d')?.scale(ratio, ratio);

    // this.pad = new SignaturePad(canvas, {
    //   backgroundColor: 'rgb(255,255,255)',
    //   penColor: 'rgb(30, 41, 59)' 
    // });

    // this.pad.addEventListener('endStroke', () => {
    //   this.signatureChange.emit(this.pad.toDataURL('image/png'));
    // });

    setTimeout(() => {
      this.initPad();
    }, 50);
  }

  private initPad() {
    const canvas = this.canvas.nativeElement;
    const ratio = Math.max(window.devicePixelRatio || 1, 1);

    const width = 500;
    const height = 180;

    canvas.width = width * ratio;
    canvas.height = height * ratio;
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';

    const ctx = canvas.getContext('2d')!;
    ctx.scale(ratio, ratio);

    // ✅ Fond blanc obligatoire sinon image transparente
    // ctx.fillStyle = 'rgb(255,255,255)';
    // ctx.fillRect(0, 0, width, height);

    this.pad = new SignaturePad(canvas, {
      backgroundColor: 'rgb(255,255,255)',
      penColor: 'rgb(30, 41, 59)',

      minWidth: 1.5, // ✅ Plus épais, sinon invisible en miniature
      maxWidth: 3.5,
      throttle: 0
    });

    this.pad.addEventListener('endStroke', () => {
      // ✅ Ne pas émettre si vide
      if (this.pad.isEmpty()) return;
      
      const dataUrl = this.pad.toDataURL('image/png');
      this.preview = dataUrl;
      this.signatureChange.emit(dataUrl);
      console.log('✅ Signature émise, length:', dataUrl.length);
    });
  }

  effacer() {
    this.pad.clear();
    this.preview = null;
    this.signatureChange.emit('');
  }

  // Si tu veux une signature tapée en police manuscrite
  genererDepuisTexte(nom: string) {
    const canvas = this.canvas.nativeElement;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = 'rgb(255,255,255)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.font = '48px "Dancing Script", cursive';
    ctx.fillStyle = '#1e293b';
    ctx.fillText(nom, 20, 90);
    const dataUrl = canvas.toDataURL('image/png');
    this.preview = dataUrl;
    this.signatureChange.emit(dataUrl);
  }

}
