import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { FaqComponent } from './layouts/faq/faq.component';
import { LayoutsComponent } from './layouts/layouts.component';
import { FirmDetailsComponent } from './components/firm-details/firm-details.component';
import { FirmTextualAnalysisComponent } from './dashboards/firm-textual-analysis/firm-textual-analysis.component';
import { DashboardsComponent } from './dashboards/dashboards.component';
import { RepositoryViewComponent } from './components/repository-view/repository-view.component';
import { ImpressumComponent } from './layouts/impressum/impressum.component';
import { DashboardContainerComponent } from './dashboards/dashboard-container/dashboard-container.component';

const routes: Routes = [
  {
    path: '',
    component: LayoutsComponent,
  },
  {
    path: '',
    component: DashboardsComponent,
    children: [
      {
        path: 'firm/details/:_id',
        component: FirmDetailsComponent
      },
      {
        path: 'repository/view',
        component: RepositoryViewComponent
      },
      {
        path: 'faq',
        component: FaqComponent
      },
      {
        path: 'impressum',
        component: ImpressumComponent
      },
      {
        path: 'dashboard',
        component: DashboardContainerComponent
      },
      {
        path: 'textual_analysis',
        component: FirmTextualAnalysisComponent
      },
    ]
  },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
