import { Injectable, Type } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface ModalData {
  component: Type<any> | null;
  data: any;
}

@Injectable({
  providedIn: 'root'
})
export class ModalService {
  private modalState = new BehaviorSubject<ModalData>({ component: null, data: null });

  public modalState$: Observable<ModalData> = this.modalState.asObservable();

  constructor() { }

  open(component: Type<any>, data: any = {}): void {
    this.modalState.next({ component, data });
  }

  close(): void {
    this.modalState.next({ component: null, data: null });
  }
}
