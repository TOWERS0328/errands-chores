import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CreateTaskPage } from './create-task.page';
import { testProviders } from '../../testing/test-providers';

describe('CreateTaskPage', () => {
  let component: CreateTaskPage;
  let fixture: ComponentFixture<CreateTaskPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CreateTaskPage],
      providers: testProviders()
    }).compileComponents();

    fixture = TestBed.createComponent(CreateTaskPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
