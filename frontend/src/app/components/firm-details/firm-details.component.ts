import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { environment } from 'src/environments/environment';
import { DataService } from '../../data.service';
import { HttpClient } from "@angular/common/http";
import { TranslateService } from '@ngx-translate/core';


@Component({
  selector: 'app-firm-details',
  templateUrl: './firm-details.component.html',
  styleUrls: ['./firm-details.component.css']
})
export class FirmDetailsComponent implements OnInit {
  apiUrl: string = window.location.hostname === "localhost" ? environment.localUrl : environment.liveUrl;

  firmDetails: any = {
    company_name: '',
    company_description: '',
    company_url: '',
    logo_link: ''
  };

  firmReports: string[] = [];
  loading: boolean = true;

  constructor(
    private activeRoute: ActivatedRoute,
    private _service: DataService,
    private http: HttpClient,
    private cdr: ChangeDetectorRef,
    private translate: TranslateService
  ) { }

  ngOnInit(): void {
    this.activeRoute.params.subscribe((params) => {
      const companyId = params['_id'];
      this.getCompanyDetails({ _id: companyId });
      this.getCompanyReports(companyId);
    });
  }

  getCompanyDetails(condition = {}, options = {}): void {
    this.loading = true;
    this._service.__post("/get/firm/details", { condition, options: options }).subscribe(
      (response: any) => {
        if (response && response.length > 0) {
          const company = response[0];
          this.firmDetails.company_name = company.company_name;
          this.firmDetails.company_description = company.company_description || this.translate.instant('FIRM_DETAILS.NO_DESCRIPTION');
          this.firmDetails.company_url = company.company_url || '#';
          this.firmDetails.logo_link = company.logo_link || '/assets/img/default.jpeg';
          this.firmDetails.reports = company.data_link ? company.data_link.split(',') : [];
        } else {
          console.warn('No company details found for the given ID.');
        }
       
      },
      (error) => {
        console.error('Error fetching company details:', error);
        this.loading = false;
      }
    );
  }

  getCompanyReports(companyId: string): void {
    this.http.get<{ data: any[] }>(`${this.apiUrl}/firms/reports`).subscribe(
      (response) => {
        if (response.data && Array.isArray(response.data)) {
          const filteredReports = response.data
            .filter((report) => report.company_id == companyId)
            .map((report) => report.s3_url_production);
          this.firmReports = [...filteredReports]
          this.cdr.detectChanges();
        } else {
          console.warn('No reports found for the given company ID.');
        }
         this.loading = false;
      },
      (error) => {
        console.error('Error fetching company reports:', error);
         this.loading = false;
      }
    );
  }

  _getReportsName(reportUrl: string): string {
    return reportUrl.substring(reportUrl.lastIndexOf('/') + 1);
  }

  getLogo(logo: string): string {
    return logo ? `${environment.Logos_link}${logo}` : '/assets/img/default.jpeg';
  }

  getPDFLink(pdf: string): string {
    return pdf; // Direct S3 URL
  }

  openPDF(pdf: string): void {
    window.open(pdf, '_blank');
  }
}
