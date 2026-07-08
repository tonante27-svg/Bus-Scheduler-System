import { LightningElement,wire,api,track } from 'lwc';
import { ShowToastEvent } from 'lightning/platformShowToastEvent'; 
import { refreshApex } from '@salesforce/apex'; // 1. Import refreshApex
import getBusSeats from '@salesforce/apex/BusBooking.getBusSeats'; // (Assuming this is your retrieval method name)
import bookSeat from '@salesforce/apex/BusBooking.bookSeat';
//import {updateRecord} from 'lightning/uiRecordApi';
import ID_FIELD from '@salesforce/schema/Bus_Seat__c.Id';
import BOOKED_FIELD from '@salesforce/schema/Bus_Seat__c.Is_Booked__c';
import { getRecord, getFieldValue } from 'lightning/uiRecordApi';
import ROUTE_NAME_FIELD from '@salesforce/schema/Bus_Route_Schedule__c.Route__r.Name';
import getSeatsForScheduleRun  from '@salesforce/apex/BusBooking.getSeatsForScheduleRun';
//import getRouteDetails  from '@salesforce/apex/BusBooking.getRouteDetailsForScheduledRun';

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
        console.log('=== BusSeatChartNoMsg initialized ===');
        console.log('Departure Date:', this.dateChosenDeparture);
        console.log('Chosen Time:', this.txtChosenTime);
        console.log('Bus ID:', this.txtBusID);
    }

    @wire(getRecord,{recordId: '$txtChosenRouteID',
        fields:[ROUTE_NAME_FIELD]
    })
    wiredRouteSchedule;

    get routeName(){
       if (this.wiredRouteSchedule.data) {
            return getFieldValue(this.wiredRouteSchedule.data, ROUTE_NAME_FIELD);
        }
        if (this.wiredRouteSchedule.error) {
            console.error('Error loading route field data:', this.wiredRouteSchedule.error);
            return 'Error Loading Route';
        }
        return 'Loading Route...';    
    }
    

    @wire(getSeatsForScheduleRun, { busId: '$txtBusID', routeScheduleId: '$txtChosenRouteID' })
    wiredSeats({ error, data }) {
        if (data) {
            // console.log('--- DATA ARRIVED FROM APEX ---');
            // console.log(JSON.stringify(data));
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
        // Return an empty array if rawSeats hasn't loaded yet from the wire
        if (!this.rawSeats || this.rawSeats.length === 0) return []; 
        
        return this.rawSeats.map(seat => {
            // Check if the dispatcher selected this seat during this active session
            const isSelectedByClient = this.selectedSeatNumbers ? this.selectedSeatNumbers.includes(seat.Name) : false;
            
            // --- CRITICAL CHECK FOR APEX WRAPPER ---
            // We evaluate lowercase, camelCase, and standard Salesforce sObject field API names
            const databaseIsBooked = seat.isBooked === true || 
                                    seat.IsBooked === true || 
                                    seat.Is_Booked__c === true ||
                                    seat.status === 'Booked';

            // 0 - Checking the  seat naming convention
            // if (seat.Name.endsWith('0A') || seat.Name.endsWith('0B')) {
            //     console.log('Inspection for Seat ' + seat.Name + ':', JSON.stringify(seat));    
            // }
            // 1. Extract just the short name (e.g., "Bus-0019-0A" becomes "0A")
            let shortDisplayName = seat.Name;
            let trueSeatLetter = '';
            if (seat.Name && seat.Name.includes('-')) {              
                const parts = seat.Name.split('-');
                shortDisplayName = parts[parts.length - 1]; // Grabs "0A"
                trueSeatLetter = shortDisplayName.slice(-1); // Grabs "A", "B", "C", or "D"
            }
            
            let finalClass = 'slds-button seat-button ';
            
            if (databaseIsBooked) {
                // 1. If booked in the database, make it a flat grey disabled button immediately on load
                finalClass += 'slds-button_neutral booked'; 
            } else if (isSelectedByClient) {
                // 2. If actively clicked by the dispatcher right now, turn it blue
                finalClass += 'slds-button_success selected-blue'; 
            } else {
                // 3. Otherwise, it's completely open and green
                finalClass += 'slds-button_success available green-default'; 
            }

            return {
            ...seat,
            SeatId: seat.SeatId || seat.Id, 
            Name: seat.Name, // Keeps full API identifier for backend tracking
            displayName: shortDisplayName, // Used for the HTML button text face
            isBooked: databaseIsBooked,
            // 2. Fix the Aisle Spacer: Look explicitly for seat letters 'B' or 'b'
            isAisleLeft: trueSeatLetter.toUpperCase() === 'B',
            computedClass: finalClass
            };
        });
    }
    get busName() {
        if (!this.rawSeats || this.rawSeats.length === 0) {
            console.log('--- busName Getter: No raw seats available yet ---');
            return 'Loading...';
        }
        
        const firstSeatName = this.rawSeats[0].Name;
        if (firstSeatName && firstSeatName.includes('-')) {
            const parsedName = firstSeatName.substring(0, firstSeatName.lastIndexOf('-'));
            //console.log(`--- busName Getter Success! The Bus Name is: ${parsedName} ---`);
            return parsedName;
        }
        return firstSeatName;
    }
    
    handleSeatClick(event) {
        // Accessing the updated attribute name from your template button!
        const selectedSeatId = event.target.dataset.seatid; 
        console.log('CRITICAL CHECK - Seat ID being sent to LDS:', selectedSeatId);
        const seatName = event.target.dataset.seatname;
        const fields = { [ID_FIELD.fieldApiName]: selectedSeatId, [BOOKED_FIELD.fieldApiName]: true };
        const recordInput = {fields};

        // Guard check: if no ID, don't execute
    if (!selectedSeatId) return;
        // Toggle logic: If already selected, remove it. Otherwise, add it.
        if (this.selectedSeatNumbers.includes(seatName)) {
            this.selectedSeatNumbers = this.selectedSeatNumbers.filter(item => item !== seatName);
        } else {
            this.selectedSeatNumbers = [...this.selectedSeatNumbers, seatName];
            bookSeat({ seatId: selectedSeatId })
            .then(() => {
                 // Refresh the seating chart after booking
                return refreshApex(this.wiredSeatsResult);
            })
            .then(() => {
                this.dispatchEvent(
                    new ShowToastEvent({
                        title: 'Success',
                        message: `Seat ${seatName} has been booked successfully!`,
                        variant: 'success',
                    }),
                );
               
            })
            .catch(error => {
                this.dispatchEvent(
                    new ShowToastEvent({
                        title: 'Error booking seat',
                        message: error.body?.message || 'Check browser console for details.' ,
                        variant: 'error',
                    }),
                );
            });
        }
    }//handleClick

}