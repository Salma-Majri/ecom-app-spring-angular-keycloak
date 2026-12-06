package ma.enset.orderservice.web;

import ma.enset.orderservice.entities.Order;
import ma.enset.orderservice.feign.InventoryRestClient;
import ma.enset.orderservice.model.Product;
import ma.enset.orderservice.repositories.OrderRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class OrderRestController {

    private final OrderRepository orderRepository;
    private final InventoryRestClient inventoryRestClient;

    @GetMapping("/orders")
    @PreAuthorize("hasRole('USER')")
    public List<Order> getAllOrders() {
        List<Order> orders = orderRepository.findAll();
        orders.forEach(order -> {
            order.getProductItems().forEach(item -> {
                Product product = inventoryRestClient.getProductById(item.getProductId());
            });
        });
        return orders;
    }

    @GetMapping("/orders/{id}")
    @PreAuthorize("hasRole('USER')")
    public Order getOrderById(@PathVariable String id) {
        Order order = orderRepository.findById(id).orElseThrow();
        order.getProductItems().forEach(item -> {
            Product product = inventoryRestClient.getProductById(item.getProductId());
        });
        return order;
    }
}