import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SpecializationForm } from './specialization-form';

describe('SpecializationForm', () => {
  let component: SpecializationForm;
  let fixture: ComponentFixture<SpecializationForm>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SpecializationForm],
    }).compileComponents();

    fixture = TestBed.createComponent(SpecializationForm);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
