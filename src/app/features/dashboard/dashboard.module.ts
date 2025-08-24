import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms'; // <-- Import FormsModule

import { DashboardRoutingModule } from './dashboard-routing.module';
import { DashboardComponent } from './dashboard.component';
import { FoodLogComponent } from './components/food-log/food-log.component';
import { QuantityModalComponent } from './components/modals/quantity-modal/quantity-modal.component';
import { AdvancedAddComponent } from './components/advanced-add/advanced-add.component';
import { AiQuickAddComponent } from './components/ai-quick-add/ai-quick-add.component';


@NgModule({
  declarations: [
    DashboardComponent,
    FoodLogComponent,
    QuantityModalComponent,
    AdvancedAddComponent,
    AiQuickAddComponent
  ],
  imports: [
    CommonModule,
    DashboardRoutingModule,
    ReactiveFormsModule,
    FormsModule // <-- Add FormsModule here
  ]
})
export class DashboardModule { }
