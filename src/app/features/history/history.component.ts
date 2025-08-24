import { Component, OnInit } from '@angular/core';
import { Observable, of } from 'rxjs';
import { DailyLogMacroSummary, FoodLogService, LoggedFood } from 'src/app/core/services/food-log.service';

@Component({
  selector: 'app-history',
  templateUrl: './history.component.html',
  styleUrls: ['./history.component.css']
})
export class HistoryComponent implements OnInit {
  logHistory$!: Observable<DailyLogMacroSummary[]>;
  selectedDate: string | null = null;
  selectedDateLog$!: Observable<LoggedFood[]>;

  constructor(private foodLogService: FoodLogService) { }

  ngOnInit(): void {
    this.logHistory$ = this.foodLogService.getLogHistoryWithMacros();
  }

  viewDateDetails(date: string): void {
    if (this.selectedDate === date) {
      // If the same date is clicked again, hide the details
      this.selectedDate = null;
      this.selectedDateLog$ = of([]);
    } else {
      this.selectedDate = date;
      this.selectedDateLog$ = this.foodLogService.getFoodLogForDate(date);
    }
  }
}
