import { Component, OnInit, OnDestroy } from '@angular/core';

@Component({
  selector: 'app-swipe-calculator',
  templateUrl: './swipe-calculator.component.html',
  styleUrls: ['./swipe-calculator.component.css']
})
export class SwipeCalculatorComponent implements OnInit , OnDestroy{

  constructor() { }

 currentDateTime: Date = new Date();
private timerId: ReturnType<typeof setInterval> | undefined;
private swipeRecord: string | undefined = '';
private targetHours: Number| undefined;
private isValidTargetHours: boolean= true;
public defaultTargetHours: Number=9;

  ngOnInit(): void {
    this.timerId = setInterval(() => {
      this.currentDateTime = new Date();
    }, 1000);
  }

  ngOnDestroy(): void {
  if (this.timerId !== undefined) {
    clearInterval(this.timerId);
  }
  }

  onFormSwipePaste(event: ClipboardEvent): void {
    this.swipeRecord = event.clipboardData?.getData('text');
    console.log('swiperecord', this.swipeRecord);
  }

  onFormSwipeInput(event: Event): void{
    const inputElement = event?.target as HTMLInputElement;
    this.swipeRecord = inputElement.value;
    console.log("pasted swipe: ", this.swipeRecord);
  }

  onTargetHourInput(event: Event): void{
    const inputElement = event.target as HTMLInputElement;
    this.targetHours  = Number(inputElement.value);
    console.log("targethours",this.targetHours);
  }

  onTargetHourPaste(event: Event): void {
    const inputElement = event.target as HTMLInputElement;
    this.targetHours = Number(inputElement.value);
    console.log("targethoursPaste",this.targetHours);
  }

  validateTargetHours():void{
  }

}
