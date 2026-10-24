package com.pizzapal.service;

import com.pizzapal.dto.OrderItemRequest;
import com.pizzapal.dto.OrderRequest;
import com.pizzapal.model.Order;
import com.pizzapal.model.OrderItem;
import com.pizzapal.repository.OrderRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
public class OrderService {

    private final OrderRepository orderRepository;

    public OrderService(OrderRepository orderRepository) {
        this.orderRepository = orderRepository;
    }

    @Transactional
    public Order createOrder(OrderRequest request) {
        Order order = new Order();
        order.setCustomerName(request.getCustomerName());
        order.setCustomerPhone(request.getCustomerPhone());

        BigDecimal subtotal = BigDecimal.ZERO;
        for (OrderItemRequest itemRequest : request.getItems()) {
            OrderItem item = new OrderItem();
            item.setItemType(itemRequest.getType());
            item.setName(itemRequest.getName());
            item.setSize(itemRequest.getSize());
            BigDecimal price = itemRequest.getPrice() == null ? BigDecimal.ZERO : itemRequest.getPrice();
            item.setPrice(price);
            item.setOrder(order);
            order.getItems().add(item);
            subtotal = subtotal.add(price);
        }
        order.setSubtotal(subtotal);
        return orderRepository.save(order);
    }

    @Transactional(readOnly = true)
    public List<Order> getAllOrders() {
        return orderRepository.findAll();
    }

    @Transactional(readOnly = true)
    public Order getOrder(Long id) {
        return orderRepository.findById(id).orElse(null);
    }
}
