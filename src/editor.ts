import { Component, input, model } from "@angular/core";
@Component({
  selector: "studio-field",
  template: `<div [class.pair]="paired()">
    @for (lang of paired() ? [0, 1] : [0]; track lang) {
      <label
        >{{ label() }} {{ paired() ? (lang ? "· AR" : "· EN") : "" }}
        <textarea
          #box
          [rows]="rows()"
          [dir]="lang ? 'rtl' : 'ltr'"
          [value]="value().split('|')[lang] || ''"
          (input)="set(lang, box.value)"
        ></textarea>
      </label>
    }
  </div>`,
  styles: `
    .pair {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 14px;
    }
    label {
      display: block;
      color: #bbb;
      margin-bottom: 18px;
      font-size: 14px;
    }
    textarea {
      display: block;
      box-sizing: border-box;
      width: 100%;
      resize: vertical;
      border: 1px solid #363636;
      border-radius: 10px;
      padding: 11px;
      background: #171717;
      color: white;
      font: inherit;
      line-height: 1.55;
      margin-top: 7px;
    }
    textarea:focus {
      outline: 1px solid var(--a);
    }
    @media (max-width: 680px) {
      .pair {
        display: block;
      }
    }
  `,
})
export class Field {
  label = input.required<string>();
  rows = input(1);
  paired = input(true);
  value = model.required<string>();
  set(lang: number, text: string) {
    const parts = this.value().split("|");
    parts[lang] = text.replaceAll("|", "");
    this.value.set(parts.every((s) => !s) ? "" : parts.join("|"));
  }
}
