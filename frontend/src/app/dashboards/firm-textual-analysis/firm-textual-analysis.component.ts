import { Component, OnInit } from '@angular/core';
import axios from 'axios';
import { Chart, registerables } from 'chart.js';
import {environment} from "../../../environments/environment";
import { TranslateService } from '@ngx-translate/core'; 


@Component({
  selector: 'app-firm-textual-analysis',
  templateUrl: './firm-textual-analysis.component.html',
  styleUrls: ['./firm-textual-analysis.component.css']
})
export class FirmTextualAnalysisComponent implements OnInit {
  apiUrl: string = (window.location.hostname == 'localhost' ? environment.localUrl : environment.liveUrl);
  aliasApiUrl: string = 'https://s3.eu-central-1.amazonaws.com/files.sustainabilitymonitor.org/AliasNamesMappingDB/names_mapping.xlsx'; // Alias mapping URL
  selectedYear: string = '';
  selectedFirm: string = '';
  years: string[] = [];
  firms: string[] = [];
  sentimentAndBertDataAvailable: boolean = false;
  bigramAndWordcloudDataAvailable: boolean = false;

  constructor(private translate: TranslateService) {
    Chart.register(...registerables);
  }

  async ngOnInit() {
    try {
      // Fetch textual data
      const response = await axios.get(`${this.apiUrl}/textualData`);
      const data = response.data.data;

      if (Array.isArray(data)) {
        this.years = Array.from(new Set(data.map((item: any) => item.year)));
        this.firms = Array.from(new Set(data.map((item: any) => item.company_name)));
      }

      // Fetch alias data
      const aliasResponse = await axios.get(this.aliasApiUrl, { responseType: 'arraybuffer' });
      // Process the alias mapping data (e.g., using a library like `xlsx` for Excel files)
      // Ensure you parse and map alias data if needed
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  }

  async updateDashboard() {
    try {
      const response = await axios.get(this.apiUrl);
      const data = response.data.data;

      const filteredData = data.filter(
          (item: any) =>
              item.year === this.selectedYear && item.company_name === this.selectedFirm
      );

      if (filteredData.length > 0) {
        this.plotBigramData(filteredData);
        this.bigramAndWordcloudDataAvailable = true;
      } else {
        console.log('No data available for the selected filters.');
        this.sentimentAndBertDataAvailable = false;
        this.bigramAndWordcloudDataAvailable = false;
      }
    } catch (error) {
      console.error('Error updating dashboard:', error);
    }
  }

  plotBigramData(filteredData: any[]) {
    const bigramData = filteredData.reduce((acc: any, item: any) => {
      const bigrams = JSON.parse(item.bigrams || '{}');
      for (const [key, value] of Object.entries(bigrams)) {
        acc[key] = (acc[key] || 0) + value;
      }
      return acc;
    }, {});

    const sortedBigrams = Object.entries(bigramData)
        .map(([key, value]) => [key, value as number])
        .sort(([, a], [, b]) => (b as number) - (a as number))
        .slice(0, 5);

    setTimeout(() => {
      const bigramCtx = document.getElementById('bigramChart') as HTMLCanvasElement | null;
      if (!bigramCtx) {
        console.error('Canvas element for bigramChart not found');
        return;
      }

      const bigramFrequencyLabel = this.translate.instant('CHART.BIGRAM_FREQUENCY');
      const bigramsAxisTitle = this.translate.instant('CHART.BIGRAMS_AXIS');
      const frequencyAxisTitle = this.translate.instant('CHART.FREQUENCY_AXIS');

      new Chart(bigramCtx, {
        type: 'bar',
        data: {
          labels: sortedBigrams.map(([key]) => key),
          datasets: [
            {
              label: bigramFrequencyLabel,
              data: sortedBigrams.map(([, value]) => value),
              backgroundColor: '#2ECC71'
            }
          ]
        },
        options: {
          plugins: {
            legend: {
              display: false
            }
          },
          responsive: true,
          scales: {
            x: {
              title: {
                display: true,
                text: bigramsAxisTitle
              }
            },
            y: {
              title: {
                display: true,
                text: frequencyAxisTitle
              }
            }
          }
        }
      });
    }, 100); // Delay to ensure DOM updates
  }
}
