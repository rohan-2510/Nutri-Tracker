import { Component, Input, OnInit } from '@angular/core';
import { FoodLogService, LoggedFood } from 'src/app/core/services/food-log.service';
import { ModalService } from 'src/app/core/services/modal.service';
import { QuantityModalComponent } from '../modals/quantity-modal/quantity-modal.component';

@Component({
  selector: 'app-food-log',
  templateUrl: './food-log.component.html',
  styleUrls: ['./food-log.component.css']
})
export class FoodLogComponent implements OnInit {
  @Input() log: LoggedFood[] | null = [];

  constructor(
    private foodLogService: FoodLogService,
    private modalService: ModalService
  ) { }

  ngOnInit(): void {
  }

  get totalCalories(): number {
    if (!this.log) {
      return 0;
    }
    return this.log.reduce((total, food) => total + (food.calories * food.quantity), 0);
  }

  get totalProtein(): number {
    if (!this.log) {
      return 0;
    }
    return this.log.reduce((total, food) => total + ((food.protein ?? 0) * food.quantity), 0);
  }

  get totalCarbs(): number {
    if (!this.log) {
      return 0;
    }
    return this.log.reduce((total, food) => total + ((food.carbs ?? 0) * food.quantity), 0);
  }

  get totalFat(): number {
    if (!this.log) {
      return 0;
    }
    return this.log.reduce((total, food) => total + ((food.fat ?? 0) * food.quantity), 0);
  }

  onEdit(item: LoggedFood): void {
    this.modalService.open(QuantityModalComponent, { food: item, isEdit: true });
  }

  onDelete(item: LoggedFood): void {
    if (item.id) {
      this.foodLogService.deleteFoodLog(item);
    }
  }
}
