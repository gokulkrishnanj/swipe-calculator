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
public targetHours: number=0;
public isValidTargetHours: boolean= true;
public defaultTargetHours: number=9;
public allSwipes: Time[] | undefined;
public inSwipesList: Time[] | undefined; 
public outSwipesList: Time[] | undefined;
public swipeDate: Date | undefined;
public bayStatus: BayStatus | undefined;
public targetHourAlert: string| undefined='';
public bayInsideTime: Date | undefined;
public bayOutSideTime: Date | undefined;
public timeLeftToCompleteEffectiveHours: Date|undefined;

  constructor() {
    this.targetHours = this.defaultTargetHours;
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

  onFormSwipeInput(): void{
    console.log("swipe paste or input", this.swipeRecord);
    if(this.swipeRecord !=null)
      this.parseAndSegregateSwipes(this.swipeRecord);
  }

  validateTargetHours():void{
    console.log('target hours validation method call' + 'current target hours, '+this.targetHours);
    this.isValidTargetHours=true;
    if(this.targetHours===undefined || this.targetHours ==null){
      this.isValidTargetHours=false;
      this.targetHourAlert = "Target hours cannot be empty";
      return;
    }
    if(this.targetHours<=0 || this.targetHours>10){
      console.log('target hours', this.targetHours);
      this.targetHourAlert = "Target hours value must be from 1-10"
      this.isValidTargetHours = false;
    }
    console.log('this.isValidTargetHOurs', this.isValidTargetHours);
  }

  onSubmit(event: Event): void {
    if(this.swipeRecord!=undefined && this.swipeRecord!=null)
      this.parseAndSegregateSwipes(this.swipeRecord)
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
    const currentDate : Date= new Date();
    console.log('currentdate : ', currentDate);
    console.log('swipe date::', this.swipeDate);
    if(this.swipeDate!=undefined && this.swipeDate!=null && this.swipeDate!=currentDate){
        this.bayStatus = this.swipeDate>currentDate?BayStatus.NextDay:BayStatus.PreviousDay;
        console.log("bays")
    }
    else{
      if(this.allSwipes.length%2===0){
        this.bayStatus = BayStatus.OutsideBay;
      }
      else{
        this.bayStatus = BayStatus.InsideBay;
      }
    }
    console.log('swipe date', this.swipeDate);
    console.log('all swipes, ',this.allSwipes);
    console.log('in list ', this.inSwipesList);
    console.log('out list ', this.outSwipesList);
    console.log('bay status ', this.bayStatus);
  }

  public calculateDurations(inSwipes: Time[], outSwipes: Time[]): void {
    
  }

}
