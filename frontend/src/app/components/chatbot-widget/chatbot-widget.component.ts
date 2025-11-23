import { Component, ViewChild, ElementRef, AfterViewChecked, HostListener, OnInit, OnDestroy } from '@angular/core'; 
import { HttpClient } from '@angular/common/http'; 
import { ChatBotDataService } from '../../core/chat-bot-data.service'; 
import { LanguageService } from '../../core/language.service'; // Path ચેક કરી લેજો
import { faCommentDots, faRobot } from '@fortawesome/free-solid-svg-icons';
import { Subscription } from 'rxjs';

interface ChatMessage {
  text: string;
  isBot: boolean;
}

const LANGUAGE_MAP = {
    'en': 'English',
    'fr': 'Français',
    'es': 'Español',
    'de': 'Deutsch',
    'it': 'Italiano',
    'nl': 'Nederlands',
    'zh': '中文', 
    'ar': 'العربية', 
};
type LanguageCode = keyof typeof LANGUAGE_MAP;

@Component({ 
  selector: 'app-chatbot-widget',
  templateUrl: './chatbot-widget.component.html',
  styleUrls: ['./chatbot-widget.component.css']
})
export class ChatbotWidgetComponent implements AfterViewChecked, OnInit, OnDestroy {

  @ViewChild('chatContainer') private chatContainerRef!: ElementRef; 

  // --- UI State Variables ---
  faCommentDots = faCommentDots;
  faRobot = faRobot;
  isChatOpen: boolean = false;
  userQuestion: string = '';
  isLoading: boolean = false;
  messages: ChatMessage[] = [];
  showFloatingWelcome: boolean = true; 

  // --- LANGUAGE AND FLOW STATES ---
  isGreetingCompleted: boolean = false; 
  isLanguageSelected: boolean = false;
  
  currentLanguage: LanguageCode = 'en'; // ચેટની હાલની ભાષા
  
  // NEW: આ વેરિએબલ Main Website ની ભાષા યાદ રાખશે
  private websiteLanguage: LanguageCode = 'en'; 

  availableLanguages = Object.entries(LANGUAGE_MAP).map(([code, name]) => ({ code, name })); 

  private translations: any = {};
  private langSubscription!: Subscription;

  constructor(
    private chatBotService: ChatBotDataService, 
    private elementRef: ElementRef, 
    private http: HttpClient,
    private languageService: LanguageService
  ) { }

  // --- LIFECYCLE HOOKS ---

  ngOnInit() {
    // Navbar માંથી ભાષા આવે ત્યારે આ કોડ ચાલશે
    this.langSubscription = this.languageService.currentLanguage$.subscribe(langCode => {
      console.log('Website language changed to:', langCode);
      
      // 1. Main Website ની ભાષા અપડેટ કરો
      this.websiteLanguage = langCode as any; 
      
      // 2. Chatbot ની ભાષા પણ આ જ સેટ કરો (અત્યાર પૂરતી)
      this.currentLanguage = langCode as any;

      // 3. ડેટા લોડ કરો અને ચેટ રીસેટ કરો (જેથી બહારનું બબલ પણ બદલાઈ જાય)
      this.loadTranslations(this.websiteLanguage, true);
    });
  }

  ngAfterViewChecked() { 
    this.scrollToBottom();
  }

  ngOnDestroy() {
    if (this.langSubscription) {
      this.langSubscription.unsubscribe();
    }
  }

  private scrollToBottom(): void {
    try {
        const element = this.chatContainerRef.nativeElement;
        element.scrollTop = element.scrollHeight; 
    } catch(err) { 
        console.warn('Could not scroll to bottom:', err);
    }
  }

  // --- TRANSLATION CORE LOGIC ---

  private loadTranslations(code: LanguageCode, isReset: boolean = false): void { 
    this.http.get(`assets/i18n/${code}.json`).subscribe(
      (data: any) => { 
        this.translations = data;
        this.currentLanguage = code; // અપડેટ Current Language
        
        if (isReset) {
            this.resetChatHistory();
        }
      },
      (error: any) => { 
        console.error(`Could not load translation for ${code}`, error);
      }
    );
  }
  
  private getTranslatedText(key: string, params?: { [key: string]: string }): string { 
    const keys = key.split('.');
    let text = this.translations;
    for (const k of keys) {
      if (text && text[k]) { text = text[k]; } else { return `[${key} not found]`; }
    }
    let result = String(text);
    if (params) {
      for (const pKey in params) { result = result.replace(`{{${pKey}}}`, params[pKey]); }
    }
    return result;
  }
  
  public getWelcomeMessage(): string { return this.getTranslatedText('ChatBOT.GREETING_MSG'); }
  private getInitialAssistantMessage(): string { return this.getTranslatedText('ChatBOT.ASSISTANT_MSG'); }
  public getLanguagePrompt(): string { return this.getTranslatedText('ChatBOT.LANG_PROMPT'); }

  // --- RESET LOGIC (MAIN CHANGE IS HERE) ---
  private resetChatHistory(): void { 
    this.messages = [];
    this.isLanguageSelected = false;
    this.isGreetingCompleted = false;
    this.userQuestion = ''; 
    this.isLoading = false; 

    // જાદુ અહીં છે: જ્યારે પણ ચેટ રીસેટ થાય, ત્યારે તેને ફરજીયાત Website Language પર લાવો.
    if (this.currentLanguage !== this.websiteLanguage) {
        this.currentLanguage = this.websiteLanguage;
        // આપણે ફરીથી ડેટા લોડ કરવો પડશે કારણ કે ભાષા બદલાઈ ગઈ છે
        this.loadTranslations(this.websiteLanguage, false);
    }
    
    // મેસેજ પુશ કરો (થોડી વાર પછી જેથી Translation લોડ થઈ જાય)
    setTimeout(() => {
        // ડુપ્લીકેટ મેસેજ ન થાય તે માટે ચેક કરો
        if(this.messages.length === 0) {
            this.messages.push({ text: this.getWelcomeMessage(), isBot: true });
            this.messages.push({ text: this.getInitialAssistantMessage(), isBot: true }); 
        }
    }, 100);
  } 

  // --- USER MANUAL SELECTION (Inside Chat) ---
  public selectLanguage(code: LanguageCode): void { 
      if (this.isLanguageSelected || this.isLoading) return;
      
      // અહી આપણે Website Language ને બદલતા નથી, ખાલી Current Language બદલીએ છીએ
      this.currentLanguage = code;
      this.isLanguageSelected = true;
      this.isLoading = true; 

      const languageName = LANGUAGE_MAP[code];
      
      this.loadTranslations(code, false); // false = Do not reset history completely yet
      
      this.messages.push({ text: `Selected: ${languageName}`, isBot: false });
      
      setTimeout(() => {
          this.isLoading = false;
          const confirmationText = this.getTranslatedText('ChatBOT.SELECT_LANG_CONFIRM', { language: languageName }); 
          this.messages.push({ text: confirmationText, isBot: true });
      }, 500); 
  }

  private translateAnswer(answer: string): string { 
    const code = this.currentLanguage;
    // અંગ્રેજી સિવાયની ભાષા હોય અને ડમી રિસ્પોન્સ હોય તો એરર મેસેજ બતાવવો (તમારું જૂનું લોજીક)
    if (code !== 'en' && (answer.includes('Sorry') || answer.includes('Dummy Response'))) {
        return this.getTranslatedText('ChatBOT.FALLBACK_API_ERROR'); 
    }
    return answer;
  }
  
  @HostListener('document:click', ['$event']) 
  onClick(event: Event) {
    if (this.isChatOpen) {
      const target = event.target as HTMLElement;
      const clickedInsideWidget = this.elementRef.nativeElement.contains(target);
      const clickedOnDropdownPanel = target.closest('.mat-select-panel') !== null;
      if (!clickedInsideWidget && !clickedOnDropdownPanel) {
        this.isChatOpen = false;
        
        // ચેટ બહાર ક્લિક કરે એટલે બધું રીસેટ (Website Language પર પાછું)
        this.resetChatHistory(); 
        
        this.showFloatingWelcome = true; 
      }
    }
  } 

  toggleChat(): void {
    this.isChatOpen = !this.isChatOpen;
    
    if (this.isChatOpen) {
        this.showFloatingWelcome = false;
        
        // ચેટ ઓપન થાય ત્યારે, જો ભાષા વેબસાઈટ કરતા અલગ હોય તો તેને સિન્ક કરી લેવી સારી.
        // અત્યારના કોડ મુજબ તે resetChatHistory કોલ કરશે એટલે વાંધો નહિ આવે.
    } else {
        // ચેટ બંધ થાય એટલે રીસેટ (Website Language પર પાછું)
        this.resetChatHistory();
        this.showFloatingWelcome = true; 
    }
  }

  sendMessage(): void {
    if (!this.userQuestion.trim() || this.isLoading) return;

    const rawQuestion = this.userQuestion;
    this.messages.push({ text: rawQuestion, isBot: false });
    this.userQuestion = ''; 
    this.isLoading = true; 
    
    if (!this.isGreetingCompleted) { 
        this.isGreetingCompleted = true; 
        this.isLoading = false;
        const prompt = this.getLanguagePrompt(); 
        this.messages.push({ text: prompt, isBot: true }); 
        return; 
    }

    if (!this.isLanguageSelected) {
      this.isLoading = false;
      this.messages.push({ text: this.getTranslatedText('ChatBOT.FALLBACK_LANG_SELECT'), isBot: true }); 
      return; 
    } 

    const questionToSend = rawQuestion;
    this.chatBotService.getChatbotAnswer(questionToSend, this.currentLanguage).subscribe({ 
      next: (response: any) => {
        const translatedAnswer = this.translateAnswer(response.answer); 
        this.messages.push({ text: translatedAnswer, isBot: true });
        this.isLoading = false; 
      },
      error: (error: any) => { 
        const errorMsg = this.getTranslatedText('ChatBOT.FALLBACK_API_ERROR'); 
        this.messages.push({ text: errorMsg, isBot: true });
        this.isLoading = false;
        console.error('Chatbot Error:', error);
      }
    });
  }
}