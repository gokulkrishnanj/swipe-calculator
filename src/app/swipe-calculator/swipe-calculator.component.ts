import { Time } from '@angular/common';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { BayStatus } from './models/BayStatus';
import { CustomTime } from './models/CustomTime';
import { min } from 'rxjs';
import { StorageService } from '../storage.service';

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
public defaultTargetHours: number=8;
public allSwipes: CustomTime[] | undefined;
public inSwipesList: CustomTime[] | undefined; 
public outSwipesList: CustomTime[] | undefined;
public swipeDate: Date | undefined;
public bayStatus: BayStatus | undefined;
public targetHourAlert: string| undefined='';
public bayInsideTime: CustomTime | undefined;
public bayOutSideTime: CustomTime | undefined;
public timeLeftToCompleteEffectiveHours: CustomTime|undefined;
public isPreviousOrNextDaySwipe: boolean = false;
public previousOrNextDayAlertMessage: string = '';

  constructor(private storageService: StorageService) {
    this.targetHours = this.defaultTargetHours;
  }

  ngOnInit(): void {
    this.timerId = setInterval(() => {
      this.currentDateTime = new Date();
    }, 1000);
    this.swipeRecord= this.storageService.getData();
    if(this.swipeRecord!=undefined && this.swipeRecord!=null)
      this.parseAndSegregateSwipes(this.swipeRecord)
  }

  ngOnDestroy(): void {
    if (this.timerId !== undefined) {
      clearInterval(this.timerId);
    }
  }

  onFormSwipeInput(): void{
    // console.log("swipe paste or input", this.swipeRecord);
    if(this.swipeRecord !=null){
      this.parseAndSegregateSwipes(this.swipeRecord);
      this.storageService.setData(this.swipeRecord);
    }
  }

  validateTargetHours():void{
    // console.log('target hours validation method call' + 'current target hours, '+this.targetHours);
    this.isValidTargetHours=true;
    if(this.targetHours===undefined || this.targetHours ==null){
      this.isValidTargetHours=false;
      this.targetHourAlert = "Target hours cannot be empty";
      return;
    }
    if(this.targetHours<=0 || this.targetHours>10){
      // console.log('target hours', this.targetHours);
      this.targetHourAlert = "Target hours value must be from 1-10"
      this.isValidTargetHours = false;
    }
    // console.log('this.isValidTargetHOurs', this.isValidTargetHours);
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
    this.storageService.clear();
  }

  public parseAndSegregateSwipes(rawText: string): void {
    // console.log('swipe data extraction method called', rawText);
    // 1. Extract and set swipeDate (Date)
    const dateMatch = rawText.match(/\b(\d{2})\/(\d{2})\/(\d{4})\b/);
    if (dateMatch) {
      const [, day, month, year] = dateMatch;
      this.swipeDate = new Date(Number(year), Number(month) - 1, Number(day));
    }

    // 2. Extract all HH:MM:SS strings and sort chronologically
    const rawTimes = (rawText.match(/\b\d{2}:\d{2}:\d{2}\b/g) || []).sort();
    // console.log('rawtime', rawTimes);
    // console.log("raw time", rawTimes);
    // 3. Map to Angular's Time[] type
    this.allSwipes = rawTimes.map(timeStr => {
      const [hours, minutes, seconds] = timeStr.split(':').map(Number);
      // console.log('hours while extract', hours);
      // console.log('minutes while extract', minutes);
      // console.log('seconds while extract', seconds);
      return { hours, minutes, seconds };
    });
    // console.log("all swipes, ", this.allSwipes);
    // 4. Segregate into In (even indices) and Out (odd indices) Time[] lists
    this.inSwipesList = this.allSwipes.filter((_, index) => index % 2 === 0);
    this.outSwipesList = this.allSwipes.filter((_, index) => index % 2 !== 0);
    const currentDate : Date= new Date();
    // console.log('currentdate : ', currentDate);
    // console.log('swipe date::', this.swipeDate);
    if(this.swipeDate!=undefined && this.swipeDate!=null && this.swipeDate!=currentDate){
        this.bayStatus = this.swipeDate>currentDate?BayStatus.NextDay:BayStatus.PreviousDay;
        this.isPreviousOrNextDaySwipe = true;
        this.previousOrNextDayAlertMessage = this.bayStatus === BayStatus.PreviousDay?"The swipe period is alredy ended":"Please enter today's swipe";
    }
    else{
      if(this.allSwipes.length%2===0){
        this.bayStatus = BayStatus.OutsideBay;
      }
      else{
        this.bayStatus = BayStatus.InsideBay;
      }
    }
    this.calculateDurations(this.inSwipesList, this.outSwipesList);
    this.timeLeftToCompleteEffectiveHours = this.calculateRemainingTime();
    console.log('in list ', this.inSwipesList);
    console.log('out list ', this.outSwipesList);
    console.log('total in time ', this.bayInsideTime);
    console.log('total out time, ', this.bayOutSideTime);
    console.log('swipe date', this.swipeDate);
    console.log('all swipes, ',this.allSwipes);
    console.log('bay status ', this.bayStatus);
    console.log("remaining time", this.timeLeftToCompleteEffectiveHours);
  }

  public calculateDurations(inSwipes: CustomTime[], outSwipes: CustomTime[]): void {
    const inSwipeCount: number = inSwipes.length;
    const outSwipeCount: number = outSwipes.length;
    const swipePairs = inSwipeCount<=outSwipeCount?inSwipeCount:outSwipeCount;
    let totalInTime: number=0;
    let totalOutTime: number=0;
    const currentDateTime: Date = new Date();
    const currentTime: CustomTime = {hours: currentDateTime.getHours(), minutes: currentDateTime.getMinutes(), seconds: currentDateTime.getSeconds()}
    if(inSwipeCount>outSwipeCount){
      totalInTime+= (this.convertTimeToSeconds(currentTime) - this.convertTimeToSeconds(inSwipes[inSwipeCount-1]));
    }
    for(let i=0; i<swipePairs;i++){
      totalInTime+= (this.convertTimeToSeconds(outSwipes[i])- this.convertTimeToSeconds(inSwipes[i]));
      if(i===swipePairs && inSwipeCount===outSwipeCount){
        totalOutTime+= (this.convertTimeToSeconds(currentTime)- this.convertTimeToSeconds(outSwipes[i]));
      }
      else{
        totalOutTime+= (this.convertTimeToSeconds(inSwipes[i+1])- this.convertTimeToSeconds(outSwipes[i]));
      }
    }
    this.bayInsideTime = this.convertSecondsToCustomTime(totalInTime);
    this.bayOutSideTime = this.convertSecondsToCustomTime(totalOutTime);
  }

  private calculateRemainingTime(): CustomTime {
    const targetTime: CustomTime = {hours: this.targetHours, minutes:0, seconds:0};
    let inTimeInSeconds:number;
    if(this.bayInsideTime!=undefined){
      if(this.bayInsideTime.hours>=this.targetHours)
        return {hours:0, minutes:0, seconds:0};
      inTimeInSeconds = this.convertTimeToSeconds(this.bayInsideTime);
      const remainingTimeInSeconds: number = this.convertTimeToSeconds(targetTime)-this.convertTimeToSeconds(this.bayInsideTime);
      const remainingTime: CustomTime = this.convertSecondsToCustomTime(remainingTimeInSeconds);
      return remainingTime;
    }
    return {hours:0, minutes:0, seconds:0};
  }

  private convertTimeToSeconds(time: CustomTime): number{
    return (time.hours*3600) + (time.minutes*60) + time.seconds;
  }

  private convertSecondsToCustomTime(timeInSeconds: number): CustomTime {
    const hours: number = Math.trunc(timeInSeconds/3600);
    const minutes: number = Math.trunc((timeInSeconds%3600)/60);
    const seconds: number = Math.trunc((timeInSeconds%3600)%60);
    return {hours: hours, minutes: minutes, seconds:seconds};
  }

}
