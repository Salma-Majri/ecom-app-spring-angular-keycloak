package ma.enset.orderservice.entities;


import jakarta.persistence.*;
import lombok.*;
import java.util.Date;
import java.util.List;

@Entity
@Table(name = "orders")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class Order {
    @Id
    private String id;
    private Date date;
    @Enumerated(EnumType.STRING)
    private OrderStatus status;
    private String clientId;

    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL)
    private List<ProductItem> productItems;
}
