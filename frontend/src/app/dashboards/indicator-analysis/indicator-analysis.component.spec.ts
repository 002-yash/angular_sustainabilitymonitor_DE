import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IndicatorAnalysisComponent } from './indicator-analysis.component';

describe('IndicatorAnalysisComponent', () => {
  let component: IndicatorAnalysisComponent;
  let fixture: ComponentFixture<IndicatorAnalysisComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ IndicatorAnalysisComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(IndicatorAnalysisComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
