import { Component, OnDestroy, OnInit, ViewChild, ViewContainerRef } from '@angular/core';
import { Subscription } from 'rxjs';
import { ModalData, ModalService } from 'src/app/core/services/modal.service';

@Component({
  selector: 'app-modal',
  templateUrl: './modal.component.html',
  styleUrls: ['./modal.component.css']
})
export class ModalComponent implements OnInit, OnDestroy {
  // The key change is setting static: false.
  // This tells Angular to resolve this query after the view has been checked.
  @ViewChild('modalContent', { read: ViewContainerRef, static: false }) modalContent!: ViewContainerRef;
  
  showModal = false;
  private modalSub!: Subscription;

  constructor(private modalService: ModalService) { }

  ngOnInit(): void {
    this.modalSub = this.modalService.modalState$.subscribe((state: ModalData) => {
      // If we are closing the modal, just hide it.
      if (!state.component) {
        this.showModal = false;
        return;
      }

      // If we are opening a modal, first make it visible.
      this.showModal = true;

      // Use a setTimeout to wait for Angular to update the view.
      // This ensures #modalContent exists before we try to use it.
      setTimeout(() => {
        if (state.component) {
          this.modalContent.clear();
          const componentRef = this.modalContent.createComponent(state.component);
          
          Object.keys(state.data).forEach(key => {
            componentRef.instance[key] = state.data[key];
          });
        }
      });
    });
  }

  ngOnDestroy(): void {
    if (this.modalSub) {
      this.modalSub.unsubscribe();
    }
  }

  closeModal(): void {
    this.modalService.close();
  }
}
