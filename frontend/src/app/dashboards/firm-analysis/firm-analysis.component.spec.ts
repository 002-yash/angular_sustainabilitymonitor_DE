import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FirmAnalysisComponent } from './firm-analysis.component';

describe('FirmAnalysisComponent', () => {
  let component: FirmAnalysisComponent;
  let fixture: ComponentFixture<FirmAnalysisComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [FirmAnalysisComponent]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(FirmAnalysisComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
