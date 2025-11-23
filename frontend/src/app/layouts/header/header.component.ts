import { Component, ElementRef, HostListener, OnInit, ViewChild } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
// Step 1: Import the LanguageService. Ensure the path is correct.
import { LanguageService } from '../../core/language.service'; 

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css']
})
export class HeaderComponent implements OnInit {
  @ViewChild('stickyMenu') menuElement: ElementRef;
  sticky: boolean = false;
  elementPosition: any;

  private readonly LANG_STORAGE_KEY = 'selected_language_code'; 
  selectedLanguage: string = 'English'; 

  languages: { name: string, code: string }[] = [
    { name: 'English', code: 'en' },
    { name: 'Français', code: 'fr' },
    { name: 'Español', code: 'es' },
    { name: 'Deutsch', code: 'de' },
    { name: 'Italiano', code: 'it' }, 
    { name: 'Nederlands', code: 'nl' },
    { name: '中文', code: 'zh' },
    { name: 'العربية', code: 'ar' }
  ];

  ngOnInit(): void {}

  ngAfterViewInit() {
    this.elementPosition = this.menuElement?.nativeElement?.offsetTop;
  }

  @HostListener('window:scroll', ['$event'])
  handleScroll() {
    const windowScroll = window.pageYOffset;
    if (windowScroll > this.elementPosition) {
      this.sticky = true;
    } else {
      this.sticky = false;
    }
  }

  scrollToElement(elementId: string): void {
    setTimeout(() => {
      const element: any = document.getElementById(elementId);
      if (element) {
        const y = element.getBoundingClientRect().top + window.pageYOffset;
        window.scrollTo({ top: y, behavior: 'smooth' });
      }
    }, 200);
  }

  // Step 2: Inject LanguageService in the constructor
  constructor(
    private translate: TranslateService,
    private languageService: LanguageService 
  ) {
    const defaultLangCode = 'en';
    const storedLangCode = localStorage.getItem(this.LANG_STORAGE_KEY);
    const initialLangCode = storedLangCode || defaultLangCode;

    this.translate.setDefaultLang(defaultLangCode);
    this.translate.use(initialLangCode); 
    
    // Sync Chatbot language on page load/refresh
    this.languageService.changeLanguage(initialLangCode); 

    const initialLangObj = this.languages.find(l => l.code === initialLangCode);
    this.selectedLanguage = initialLangObj ? initialLangObj.name : 'English';
  }

  selectLanguage(langName: string): void {
    const selectedLangObj = this.languages.find(l => l.name === langName);
    const langCode = selectedLangObj ? selectedLangObj.code : 'en';

    // 1. Update the application language (ngx-translate)
    this.translate.use(langCode);
    localStorage.setItem(this.LANG_STORAGE_KEY, langCode);
    this.selectedLanguage = langName;

    // 2. Update the Chatbot language via the service
    this.languageService.changeLanguage(langCode);
  }
}