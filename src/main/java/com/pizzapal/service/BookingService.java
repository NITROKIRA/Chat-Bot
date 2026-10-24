package com.pizzapal.service;

import com.pizzapal.dto.BookingRequest;
import com.pizzapal.model.TableBooking;
import com.pizzapal.repository.TableBookingRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class BookingService {

    private final TableBookingRepository bookingRepository;

    public BookingService(TableBookingRepository bookingRepository) {
        this.bookingRepository = bookingRepository;
    }

    @Transactional
    public TableBooking createBooking(BookingRequest request) {
        TableBooking booking = new TableBooking();
        booking.setName(request.getName());
        booking.setGuests(request.getGuests());
        booking.setDate(request.getDate());
        booking.setTime(request.getTime());
        booking.setPhone(request.getPhone());
        return bookingRepository.save(booking);
    }

    @Transactional(readOnly = true)
    public List<TableBooking> getAllBookings() {
        return bookingRepository.findAll();
    }
}
