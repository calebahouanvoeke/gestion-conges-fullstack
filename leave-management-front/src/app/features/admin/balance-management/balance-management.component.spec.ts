import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BalanceManagementComponent } from './balance-management.component';

describe('BalanceManagementComponent', () => {
  let component: BalanceManagementComponent;
  let fixture: ComponentFixture<BalanceManagementComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BalanceManagementComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BalanceManagementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
