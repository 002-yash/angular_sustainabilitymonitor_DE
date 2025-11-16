import { Injectable } from '@angular/core';
import { MatPaginatorIntl } from '@angular/material/paginator';
import { TranslateService } from '@ngx-translate/core';
import { Subject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class PaginatorIntlService extends MatPaginatorIntl {
  override changes = new Subject<void>();

  constructor(private translate: TranslateService) {
    super();
    // ભાષા બદલાય ત્યારે લેબલ્સને અપડેટ કરો
    this.translate.onLangChange.subscribe(() => {
      this.getAndInitTranslations();
    });
    // શરૂઆતમાં લેબલ્સ સેટ કરો
    this.getAndInitTranslations(); 
  }

  getAndInitTranslations() {
  
    this.itemsPerPageLabel = this.translate.instant('PAGINATOR.ITEMS_PER_PAGE');
    this.nextPageLabel = this.translate.instant('PAGINATOR.NEXT_PAGE');
    this.previousPageLabel = this.translate.instant('PAGINATOR.PREVIOUS_PAGE');
    this.firstPageLabel = this.translate.instant('PAGINATOR.FIRST_PAGE');
    this.lastPageLabel = this.translate.instant('PAGINATOR.LAST_PAGE');
    

    this.getRangeLabel = (page: number, pageSize: number, length: number) => {
      if (length === 0 || pageSize === 0) {
        return this.translate.instant('PAGINATOR.RANGE_LABEL_DEFAULT', { length: length });
      }
      length = Math.max(length, 0);
      const startIndex = page * pageSize;
      const endIndex = startIndex < length ? Math.min(startIndex + pageSize, length) : startIndex + pageSize;
      
      
      return this.translate.instant('PAGINATOR.RANGE_LABEL', {
        start: startIndex + 1,
        end: endIndex,
        length: length
      });
    };

    this.changes.next();
  }
}