import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AttachmentsDialogComponent } from './attachments-dialog.component';

describe('AttachmentsDialogComponent', () => {
  let component: AttachmentsDialogComponent;
  let fixture: ComponentFixture<AttachmentsDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AttachmentsDialogComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AttachmentsDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
