import { LightningElement,wire,api } from 'lwc';
import { ShowToastEvent } from 'lightning/platformShowToastEvent'; 
import { refreshApex } from '@salesforce/apex'; // 1. Import refreshApex
import getBusSeats from '@salesforce/apex/BusBooking.getBusSeats'; // (Assuming this is your retrieval method name)
import bookSeat from '@salesforce/apex/BusBooking.bookSeat';
// 1. Import the core static resource bundle
import BUS_ASSETS from '@salesforce/resourceUrl/busAssets';

export default class BusSeatChartNoMsg extends LightningElement {
    @api busId;
    @api routeScheduleId;
    @api selectedSeatNumbers  = [];
    seats;
    error;
    @wire(getBusSeats, { busId: '$busId' ,routeScheduleId: '$routeScheduleId'})
    wiredSeats(result) {
        this.wiredSeatsResult = result;
        const { data, error } = result;
        if (data) {
            this.seats = data;
            this.error = undefined;
        } else if (error) {
            this.error = error;
            this.seats = undefined;
        }
    }

    handleSeatClick(event) {
        const seatId = event.target.dataset.seatid;
        const seatNumber = event.target.dataset.seatnumber; // e.g., '3B'

        bookSeat({ seatNumber: seatNumber, routeScheduleId: this.routeScheduleId })
            .then(() => {
                // 1. Run whatever UI adjustments you already have here (like turning it gray)
                this.selectedSeatId = seatId;

                // Refresh the seating chart to reflect the updated booking status
                this.refreshSeatingChart();
            })
            .catch(error => {
                this.dispatchEvent(
                    new ShowToastEvent({
                        title: 'Error booking seat',
                        message: error?.body?.message || error.message || 'Unknown error',
                        variant: 'error'
                    })
                );
            });
    }

    refreshSeatingChart() {
        return refreshApex(this.wiredSeatsResult);
    }

}