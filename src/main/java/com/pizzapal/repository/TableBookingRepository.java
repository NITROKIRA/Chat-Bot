package com.pizzapal.repository;

import com.pizzapal.model.TableBooking;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TableBookingRepository extends JpaRepository<TableBooking, Long> {
}
