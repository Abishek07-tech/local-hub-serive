package com.localhub.enquiry.entity;

import com.localhub.rental.entity.RentalCostVersion;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.OffsetDateTime;

@Entity
@Table(name = "enquiry_cost_snapshots")
public class EnquiryCostSnapshot {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "enquiry_id", nullable = false, unique = true)
    private Enquiry enquiry;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "cost_version_id")
    private RentalCostVersion costVersion;

    @Column(name = "monthly_rent", nullable = false, precision = 12, scale = 2)
    private BigDecimal monthlyRent;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal maintenance;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal deposit;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal brokerage;

    @Column(name = "custom_items_json", columnDefinition = "TEXT")
    private String customItemsJson;

    @Column(name = "estimated_monthly_cost", nullable = false, precision = 12, scale = 2)
    private BigDecimal estimatedMonthlyCost;

    @Column(name = "initial_payment", nullable = false, precision = 12, scale = 2)
    private BigDecimal initialPayment;

    @Column(name = "captured_at", nullable = false, updatable = false)
    private OffsetDateTime capturedAt = OffsetDateTime.now();

    public Long getId() { return id; }
    public Enquiry getEnquiry() { return enquiry; }
    public void setEnquiry(Enquiry enquiry) { this.enquiry = enquiry; }
    public RentalCostVersion getCostVersion() { return costVersion; }
    public void setCostVersion(RentalCostVersion costVersion) { this.costVersion = costVersion; }
    public BigDecimal getMonthlyRent() { return monthlyRent; }
    public void setMonthlyRent(BigDecimal monthlyRent) { this.monthlyRent = monthlyRent; }
    public BigDecimal getMaintenance() { return maintenance; }
    public void setMaintenance(BigDecimal maintenance) { this.maintenance = maintenance; }
    public BigDecimal getDeposit() { return deposit; }
    public void setDeposit(BigDecimal deposit) { this.deposit = deposit; }
    public BigDecimal getBrokerage() { return brokerage; }
    public void setBrokerage(BigDecimal brokerage) { this.brokerage = brokerage; }
    public String getCustomItemsJson() { return customItemsJson; }
    public void setCustomItemsJson(String customItemsJson) { this.customItemsJson = customItemsJson; }
    public BigDecimal getEstimatedMonthlyCost() { return estimatedMonthlyCost; }
    public void setEstimatedMonthlyCost(BigDecimal estimatedMonthlyCost) { this.estimatedMonthlyCost = estimatedMonthlyCost; }
    public BigDecimal getInitialPayment() { return initialPayment; }
    public void setInitialPayment(BigDecimal initialPayment) { this.initialPayment = initialPayment; }
    public OffsetDateTime getCapturedAt() { return capturedAt; }
}

