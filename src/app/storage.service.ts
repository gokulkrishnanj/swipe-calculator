import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class StorageService {

  private key:string='swipe-record';

  constructor() { }

  setData(value: string):void{
    localStorage.setItem(this.key, value);
  }

  getData(): string|undefined{
    const data = localStorage.getItem(this.key);
    return data ? data:undefined;
  }

  removeData():void{
    localStorage.removeItem(this.key);
  }

  clear(): void{
    localStorage.clear();
  }


}
