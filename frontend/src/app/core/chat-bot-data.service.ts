import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, delay, of } from 'rxjs'; 

/**
 * Interface for the expected structure of objects inside the dummy JSON file.
 */
interface ChatDummyResponse {
  question: string;
  answer: string;
  keywords: string[];
}

@Injectable({
  providedIn: 'root'
})
export class ChatBotDataService { 

  private dummyDataUrl = 'assets/dummy-chatbot-data.json'; 

  constructor(private http: HttpClient) { } 
  
  /**
   * Private method to load the dummy JSON data from the assets folder.
   */
  private loadDummyData(): Observable<ChatDummyResponse[]> {
    return this.http.get<ChatDummyResponse[]>(this.dummyDataUrl).pipe(
      delay(500) // Simulate network delay (500ms)
    );
  }
/**
   * Retrieves an answer, accepting the language parameter.
   */
  // getChatbotAnswer(question: string, language: string): Observable<any> { // <-- CHANGES HERE: Using string type
    // ... (rest of the logic remains the same)
    
    // NOTE: When connecting to the REAL API, you will send the 'language' variable here:
    // return this.http.post(this.realApiUrl, { question, language }); 
    
    // ... (rest of the dummy data logic)
  // }
  /**
   * Retrieves an answer, accepting the language parameter.
   */
  getChatbotAnswer(question: string, language: string): Observable<any> { 
    const lowerCaseQuestion = question.toLowerCase();

    // Load data and search for a keyword match
    return this.loadDummyData().pipe(
      map(data => {
        const foundItem = data.find(item => 
          item.keywords.some(keyword => lowerCaseQuestion.includes(keyword))
        );

        let answerText;
        if (foundItem) {
          answerText = foundItem.answer;
        } else {
          // Fallback message (in English, to be translated by the component if needed)
          answerText = `Dummy Response: Sorry, a specific answer for your question ("${question}") was not found in the dummy data.`;
        }

        return {
          answer: answerText,
          status: 'success'
        };
      })
    );
  }
}
