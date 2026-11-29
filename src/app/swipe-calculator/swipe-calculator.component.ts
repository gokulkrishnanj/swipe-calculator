import { Time } from '@angular/common';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { BayStatus } from './models/BayStatus';

@Component({
  selector: 'app-swipe-calculator',
  templateUrl: './swipe-calculator.component.html',
  styleUrls: ['./swipe-calculator.component.css']
})
export class SwipeCalculatorComponent implements OnInit , OnDestroy{


public currentDateTime: Date = new Date();
private timerId: ReturnType<typeof setInterval> | undefined;
public swipeRecord: string | undefined = '';
private targetHours: number;
public isValidTargetHours: boolean= true;
public defaultTargetHours: Number=9;
public allSwipes: Time[] | undefined;
public inSwipesList: Time[] | undefined; 
public outSwipesList: Time[] | undefined;
public swipeDate: Date | undefined;
public bayStatus: BayStatus | undefined;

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
    this.parseAndSegregateSwipes(String(this.swipeRecord));
  }

  onFormSwipeInput(event: Event): void{
    const inputElement = event?.target as HTMLInputElement;
    this.swipeRecord = inputElement.value;
    console.log("pasted swipe: ", this.swipeRecord);
    this.parseAndSegregateSwipes(this.swipeRecord);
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

  clearData(event:Event):void{
    this.isValidTargetHours=true;
    this.targetHours=9;
    this.swipeRecord='';
    this.allSwipes=[];
    this.inSwipesList =[];
    this.outSwipesList=[];
    this.swipeDate=undefined;
  }

  public parseAndSegregateSwipes(rawText: string): void {
    console.log('swipe data extraction method called');
    // 1. Extract and set swipeDate (Date)
    const dateMatch = rawText.match(/\b(\d{2})\/(\d{2})\/(\d{4})\b/);
    if (dateMatch) {
      const [, day, month, year] = dateMatch;
      this.swipeDate = new Date(Number(year), Number(month) - 1, Number(day));
    }

    // 2. Extract all HH:MM:SS strings and sort chronologically
    const rawTimes = (rawText.match(/\b\d{2}:\d{2}:\d{2}\b/g) || []).sort();

    // 3. Map to Angular's Time[] type
    this.allSwipes = rawTimes.map(timeStr => {
      const [hours, minutes] = timeStr.split(':').map(Number);
      return { hours, minutes };
    });

    // 4. Segregate into In (even indices) and Out (odd indices) Time[] lists
    this.inSwipesList = this.allSwipes.filter((_, index) => index % 2 === 0);
    this.outSwipesList = this.allSwipes.filter((_, index) => index % 2 !== 0);
    if(this.allSwipes.length%2===0){
      this.bayStatus = BayStatus.OutsideBay;
    }
    else{
      this.bayStatus = BayStatus.InsideBay;
    }
    console.log('swipe date', this.swipeDate);
    console.log('all swipes, ',this.allSwipes);
    console.log('in list ', this.inSwipesList);
    console.log('out list ', this.outSwipesList);
    console.log('bay status ', this.bayStatus);
  }

}
