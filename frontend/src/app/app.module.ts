import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { NgChartsModule } from 'ng2-charts';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { LayoutsComponent } from './layouts/layouts.component';
import { HomeComponent } from './layouts/home/home.component';
import { HeaderComponent } from './layouts/header/header.component';
import { FooterComponent } from './layouts/footer/footer.component';
import { AboutUsComponent } from './layouts/about-us/about-us.component';
import { FirmsComponent } from './layouts/firms/firms.component';
import { ContactUsComponent } from './layouts/contact-us/contact-us.component';
import { DashboardComponent } from './layouts/dashboard/dashboard.component';
import { CarouselModule } from 'ngx-owl-carousel-o';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatTabsModule } from '@angular/material/tabs';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { HttpClientModule } from '@angular/common/http';
import { DashboardsComponent } from './dashboards/dashboards.component';
import { CommonModule } from '@angular/common';
import { FirmDetailsComponent } from './components/firm-details/firm-details.component';
import { RepositoryViewComponent } from './components/repository-view/repository-view.component';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { FirmTextualAnalysisComponent } from './dashboards/firm-textual-analysis/firm-textual-analysis.component';
import { FaqComponent } from './layouts/faq/faq.component';
import { ImpressumComponent } from './layouts/impressum/impressum.component';
import { FirmAnalysisComponent } from "./dashboards/firm-analysis/firm-analysis.component";
import { SectorAnalysisComponent } from './dashboards/sector-analysis/sector-analysis.component';
import { IndicatorAnalysisComponent } from './dashboards/indicator-analysis/indicator-analysis.component';
import { DashboardContainerComponent } from './dashboards/dashboard-container/dashboard-container.component';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatPaginatorModule } from '@angular/material/paginator';
import { FullscreenSpinnerComponent } from './components/common/fullscreen-spinner/fullscreen-spinner.component';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { TranslateModule, TranslateLoader } from '@ngx-translate/core';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';
import { HttpClient } from '@angular/common/http';

import { MatPaginatorIntl } from '@angular/material/paginator';
import { PaginatorIntlService } from './core/services/paginator-intl.service';
import { ChatbotWidgetComponent } from './components/chatbot-widget/chatbot-widget.component';

import { MatIconModule } from '@angular/material/icon';

export function HttpLoaderFactory(http: HttpClient) {
  return new TranslateHttpLoader(http, './assets/i18n/', '.json'); 
}
@NgModule({
  declarations: [
    AppComponent,
    LayoutsComponent,
    HomeComponent,
    HeaderComponent,
    FooterComponent,
    AboutUsComponent,
    FirmsComponent,
    ContactUsComponent,
    DashboardComponent,
    DashboardsComponent,
    FirmDetailsComponent,
    RepositoryViewComponent,
    FirmTextualAnalysisComponent,
    FaqComponent,
    ImpressumComponent,
    FirmAnalysisComponent,
    SectorAnalysisComponent,
    IndicatorAnalysisComponent,
    DashboardContainerComponent,
    FullscreenSpinnerComponent,
    ChatbotWidgetComponent,
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    CarouselModule,
    BrowserAnimationsModule,
    FormsModule,
    HttpClientModule,
    CommonModule,
    FontAwesomeModule,
    NgChartsModule,
    MatTableModule,
    MatTabsModule,
    MatCheckboxModule,
    MatFormFieldModule,
    MatSelectModule,
    MatInputModule,
    MatButtonModule,
    ReactiveFormsModule,
    MatProgressSpinnerModule,
    MatAutocompleteModule,
    MatPaginatorModule,
    NgbModule,
    MatIconModule,
  TranslateModule.forRoot({
  loader: {
    provide: TranslateLoader,
    useFactory: HttpLoaderFactory, 
    deps: [HttpClient] 
  }
}),

  ],
  providers: [{ provide: MatPaginatorIntl, useClass: PaginatorIntlService }],
  bootstrap: [AppComponent]
})
export class AppModule { }  
