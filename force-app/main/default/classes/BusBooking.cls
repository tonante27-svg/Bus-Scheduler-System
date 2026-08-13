public with sharing class BusBooking {
    /**
     * @description Books a bus seat by setting its Is_Booked__c flag to true
     * @param seatId The Id of the Bus_Seat__c record to book
     * @throws AuraHandledException if the seat is already booked
     */
    @AuraEnabled
    public static void bookSeat(Id seatId){
        Bus_Seat__c seatToBook =[SELECT Id, Is_Booked__c FROM  Bus_Seat__c WHERE Id  =: seatId WITH USER_MODE];
        if(!seatToBook.Is_Booked__c){
            seatToBook.Is_Booked__c = true;
            update as user seatToBook;
        }else{
            throw new AuraHandledException('This seat has already been taken!');
        }
    }
    /**
     * @description Retrieves all bus seats for a given bus
     * @param busId The Id of the Bus__c record to get seats for
     * @return List<Bus_Seat__c> List of bus seats with their booking status
     */
    @AuraEnabled(cacheable=true)
    public static List<Bus_Seat__c> getBusSeats(Id busId){
        List<Bus_Seat__c> seatsToBook =[SELECT Id,Row_Number__c, Seat_Letter__c, Is_Booked__c,Class_Type__c, Name FROM  Bus_Seat__c WHERE Bus__c =: busId WITH USER_MODE ORDER BY Row_Number__c ASC, Seat_Letter__c ASC];
      return seatsToBook;
        
    }
    @AuraEnabled(cacheable=true)
    public static List<Bus__c> getActiveBuses() {
        return [
            SELECT Id, Name, Vehicle_ID_Number__c 
            FROM Bus__c 
            WHERE Status__c = 'Active' 
            WITH USER_MODE 
            ORDER BY Name ASC
        ];
    }

    @AuraEnabled(cacheable=true)
    public static List<BusSeatData> getSeatsForScheduleRun(Id busId, Id routeScheduleId) {
        try {
            // 1. Safety Check: If the flow hasn't provided a Schedule ID yet, return empty
            if (routeScheduleId == null) {
                return new List<BusSeatData>();
            }

            // 2. Query all physical template seats belonging to this physical Bus layout
            List<Bus_Seat__c> physicalSeats = [
                SELECT Id, Name 
                FROM Bus_Seat__c 
                WHERE Bus__c = :busId 
                WITH USER_MODE
                ORDER BY Name ASC
                
            ];

            // 3. Query all tickets already permanently booked for this specific Schedule Instance Run
            Set<String> takenSeatNames = new Set<String>();
            for (Bus_Ticket__c ticket : [
                SELECT Bus_Seat__c 
                FROM Bus_Ticket__c 
                WHERE Route_Schedule__c = :routeScheduleId 
                AND Booked__c = true
                WITH USER_MODE
            ]) {
                if (String.isNotBlank(ticket.Bus_Seat__c)) {
                    takenSeatNames.add(ticket.Bus_Seat__c);
                }
            }

            // 4. Combine the data into an array of lightweight data objects for the LWC
            List<BusSeatData> seatList = new List<BusSeatData>();
            for (Bus_Seat__c physicalSeat : physicalSeats) {
                BusSeatData seat = new BusSeatData();
                seat.SeatId = physicalSeat.Id;
                seat.Name = physicalSeat.Name;
                
                // If the seat name exists in our taken set, mark it as true (disabled/gray)
                seat.isBooked = takenSeatNames.contains(physicalSeat.Name);
                
                seatList.add(seat);
            }

            return seatList;

        } catch (Exception e) {
            throw new AuraHandledException('Error resolving seating chart: ' + e.getMessage());
        }
    }

    // Lightweight inner class to structure the exact parameters the LWC HTML loops through
    /**
     * Data transfer object for seat information returned to the Lightning web component.
     */
    public class BusSeatData {
        /**
         * The Id of the physical Bus_Seat__c record.
         */
        @AuraEnabled public Id SeatId { get; set; }

        /**
         * The display name of the seat.
         */
        @AuraEnabled public String Name { get; set; }

        /**
         * Whether this seat has already been booked for the current schedule run.
         */
        @AuraEnabled public Boolean isBooked { get; set; }
    }
}