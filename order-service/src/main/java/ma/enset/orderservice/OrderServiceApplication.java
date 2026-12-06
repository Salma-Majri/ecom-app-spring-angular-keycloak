package ma.enset.orderservice;

import ma.enset.orderservice.entities.Order;
import ma.enset.orderservice.entities.OrderStatus;
import ma.enset.orderservice.entities.ProductItem;
import ma.enset.orderservice.repositories.OrderRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.openfeign.EnableFeignClients;
import org.springframework.context.annotation.Bean;

import java.util.Date;
import java.util.List;

@SpringBootApplication
@EnableFeignClients
public class OrderServiceApplication {

	public static void main(String[] args) {
		SpringApplication.run(OrderServiceApplication.class, args);
	}
	@Bean
	CommandLineRunner commandLineRunner(OrderRepository orderRepository) {
		return args -> {
			Order order = Order.builder()
					.id("CMD01")
					.date(new Date())
					.status(OrderStatus.CREATED)
					.clientId("C01")
					.build();

			List<ProductItem> items = List.of(
					ProductItem.builder().productId("P01").price(8500).quantity(2).order(order).build(),
					ProductItem.builder().productId("P02").price(2200).quantity(1).order(order).build()
			);
			order.setProductItems(items);
			orderRepository.save(order);
		};
	}

}
