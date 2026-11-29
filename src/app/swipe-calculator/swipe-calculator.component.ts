import { Component, OnInit, OnDestroy } from '@angular/core';

@Component({
  selector: 'app-swipe-calculator',
  templateUrl: './swipe-calculator.component.html',
  styleUrls: ['./swipe-calculator.component.css']
})
export class SwipeCalculatorComponent implements OnInit , OnDestroy{


public currentDateTime: Date = new Date();
private timerId: ReturnType<typeof setInterval> | undefined;
private swipeRecord: string | undefined = '';
private targetHours: number;
public isValidTargetHours: boolean= true;
public defaultTargetHours: Number=9;
public inSwipesList: Object[]=[]; 
public outSwipesList: Object[]=[];

  constructor() {
    this.targetHours=0;
  }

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
    // console.log('swiperecord', this.swipeRecord);
  }

  onFormSwipeInput(event: Event): void{
    const inputElement = event?.target as HTMLInputElement;
    this.swipeRecord = inputElement.value;
    // console.log("pasted swipe: ", this.swipeRecord);
  }

  onTargetHourInput(event: Event): void{
    const inputElement = event.target as HTMLInputElement;
    this.targetHours  = Number(inputElement.value);
    // console.log("targethours9876drtcfghjk",this.targetHours);
    this.isValidTargetHours = true;
    this.validateTargetHours();
  }

  onTargetHourPaste(event: Event): void {
    const inputElement = event.target as HTMLInputElement;
    this.targetHours = Number(inputElement.value);
    // console.log("targethoursPaste",this.targetHours);
    this.isValidTargetHours = true;
    this.validateTargetHours();
  }

  validateTargetHours():void{
    console.log('target hours validation method call' + 'current target hours, '+this.targetHours);
    if(this.targetHours<=0 || this.targetHours>10){
      console.log('target hours', this.targetHours);
      this.isValidTargetHours = false;
    }
    console.log('this.isValidTargetHOurs', this.isValidTargetHours);
  }

  onSubmit(event: Event): void {
    console.log('submit called');
    event.preventDefault();
  }

}
