import { Component, Input, OnInit } from '@angular/core';
import { FormControl, Validators } from '@angular/forms';
import { Food } from 'src/app/core/models/food.model'; // <-- CORRECTED IMPORT PATH
import { FoodLogService, LoggedFood } from 'src/app/core/services/food-log.service';
import { ModalService } from 'src/app/core/services/modal.service';

@Component({
  selector: 'app-quantity-modal',
  templateUrl: './quantity-modal.component.html',
  styleUrls: ['./quantity-modal.component.css']
})
export class QuantityModalComponent implements OnInit {
  @Input() food!: Food | LoggedFood;
  @Input() isEdit = false;

  quantityControl = new FormControl(1, [Validators.required, Validators.min(0.1)]);

  constructor(
    private foodLogService: FoodLogService,
    private modalService: ModalService
  ) { }

  ngOnInit(): void {
    if (this.isEdit) {
      const loggedFood = this.food as LoggedFood;
      this.quantityControl.setValue(loggedFood.quantity);
    }
  }

  saveChanges(): void {
    if (this.quantityControl.invalid) {
      return;
    }

    const quantity = this.quantityControl.value;
    if (!quantity) return;

    if (this.isEdit) {
      this.foodLogService.updateFoodLog(this.food as LoggedFood, quantity)
        .then(() => {
          console.log(`${this.food.name} updated with quantity: ${quantity}`);
          this.closeModal();
        })
        .catch(error => console.error('Error updating food log:', error));
    } else {
      this.foodLogService.addFoodLog(this.food, quantity)
        .then(() => {
          console.log(`${this.food.name} logged with quantity: ${quantity}`);
          this.closeModal();
        })
        .catch(error => console.error('Error logging food:', error));
    }
  }

  closeModal(): void {
    this.modalService.close();
  }
}
