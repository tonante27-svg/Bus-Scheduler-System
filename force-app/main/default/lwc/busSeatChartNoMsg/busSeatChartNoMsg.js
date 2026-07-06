import { LightningElement,wire,api,track } from 'lwc';
import { ShowToastEvent } from 'lightning/platformShowToastEvent'; 
import { refreshApex } from '@salesforce/apex'; // 1. Import refreshApex
import getBusSeats from '@salesforce/apex/BusBooking.getBusSeats'; // (Assuming this is your retrieval method name)
import bookSeat from '@salesforce/apex/BusBooking.bookSeat';
import getSeatsForScheduleRun  from '@salesforce/apex/BusBooking.getSeatsForScheduleRun';
// 1. Import the core static resource bundle
import BUS_ASSETS from '@salesforce/resourceUrl/busAssets';

export default class BusSeatChartNoMsg extends LightningElement {
 luxuryBusImage = `${BUS_ASSETS}/luxuryLinerBus.png`;
    @api txtBusID;
    @api txtChosenTime;
    @api dateChosenDeparture;
    @api txtChosenRouteID;
    @api selectedSeatNumbers = [];
    @track rawSeats = [];

    
    error;

    connectedCallback() {
    console.log('--- LWC INITIALIZED BY FLOW ---');
    console.log('Bus ID passed from Flow:', this.txtBusID);
    console.log('Route ID passed from Flow:', this.txtChosenRouteID);
}

    @wire(getSeatsForScheduleRun, { busId: '$txtBusID', routeScheduleId: '$txtChosenRouteID' })
    wiredSeats({ error, data }) {
        if (data) {
            console.log('--- DATA ARRIVED FROM APEX ---');
            console.log(JSON.stringify(data));
            this.rawSeats = data;
            this.error = undefined;
        } else if (error) {
            console.error('--- APEX WIRE ERROR ---', error);
            this.error = error;
            this.rawSeats = undefined;
        }
    }
// 2. Format data dynamically to add a "computedClass" property on the fly
    get seats() {
        // Return an empty array if rawSeats hasn't loaded yet
        if (!this.rawSeats) return []; 
        
        return this.rawSeats.map(seat => {
            // Ensure this.selectedSeatNumbers is initialized as an array (e.g., = []) at the top of your class!
            const isSelectedByClient = this.selectedSeatNumbers ? this.selectedSeatNumbers.includes(seat.Name) : false;
            return {
                ...seat,
                Id: seat.SeatId,
                computedClass: `seat-button available ${isSelectedByClient ? 'selected-blue' : 'green-default'}`
            };
        });
    }

    handleSeatClick(event) {
        // Accessing the updated attribute name from your template button!
        const selectedSeatId = event.target.dataset.seatid; 
        console.log('Selected Seat ID:', selectedSeatId);
        const seatName = event.target.dataset.seatname;

        // Toggle logic: If already selected, remove it. Otherwise, add it.
        if (this.selectedSeatNumbers.includes(seatName)) {
            this.selectedSeatNumbers = this.selectedSeatNumbers.filter(item => item !== seatName);
        } else {
            this.selectedSeatNumbers = [...this.selectedSeatNumbers, seatName];
        }
    }

    refreshSeatingChart() {
        return refreshApex(this.wiredSeatsResult);
    }

}