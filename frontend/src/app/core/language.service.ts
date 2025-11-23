import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class LanguageService {

  private languageSubject = new BehaviorSubject<string>('en');
  

  currentLanguage$ = this.languageSubject.asObservable();

  constructor() { }


  changeLanguage(langCode: string) {
    this.languageSubject.next(langCode);
  }
}