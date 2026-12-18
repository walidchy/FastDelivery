package ma.fastdelivery.store;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.*;
import static java.math.BigDecimal.valueOf;

public final class Pricing {
    public record Line(int id, String name, String category, BigDecimal price, int grams, int qty) {
        BigDecimal amount() { return price.multiply(valueOf(qty)); }
    }
    public record Quote(List<Line> items, BigDecimal subtotal, BigDecimal tierSaving, String promo,
        BigDecimal saving, int redeemed, BigDecimal vat, int shipping, BigDecimal total, int earned, long grams) {}
    static BigDecimal percent(BigDecimal n, int rate) {
        return n.multiply(valueOf(rate)).movePointLeft(2).setScale(2, RoundingMode.HALF_UP);
    }
    static int tier(BigDecimal volume) {
        return volume.compareTo(valueOf(30000)) >= 0 ? 10 : volume.compareTo(valueOf(15000)) >= 0 ? 7 :
            volume.compareTo(valueOf(5000)) >= 0 ? 3 : 0;
    }
    static Quote calculate(List<Line> lines, int rate, boolean first, int balance, int points, String mode, String city) {
        BigDecimal sum = BigDecimal.ZERO, electronics = BigDecimal.ZERO;
        long grams = 0;
        for (var line : lines) {
            sum = sum.add(line.amount());
            grams += (long)line.grams * line.qty;
            if (line.category.equals("ELEC")) electronics = electronics.add(line.amount());
        }
        // With a uniform VAT rate, proportional savings may be expressed inclusive of VAT.
        var tierSaving = percent(sum,rate);
        var base = sum.subtract(tierSaving);
        var cap = percent(sum,20).subtract(tierSaving);
        var candidates = List.of(
            sum.compareTo(valueOf(1200)) >= 0 ? percent(base,5) : BigDecimal.ZERO,
            sum.compareTo(valueOf(3000)) >= 0 ? percent(base,10) : BigDecimal.ZERO,
            percent(electronics.subtract(percent(electronics,rate)),8),
            rate >= 7 ? percent(base,5) : BigDecimal.ZERO,
            first ? percent(base,15) : BigDecimal.ZERO);
        String code = "";
        BigDecimal best = BigDecimal.ZERO;
        for (int i=0; i<candidates.size(); i++) {
            var saving = candidates.get(i).min(cap);
            if (saving.compareTo(best)>0) { best=saving; code="P"+(i+1); }
        }
        var due = base.subtract(best);
        if (points<0 || points%100!=0 || points>balance || valueOf(points/2).compareTo(due.multiply(new BigDecimal("0.30")))>0)
            throw new IllegalArgumentException("POINTS");
        due = due.subtract(valueOf(points/2));
        int shipping = switch (mode) {
            case "STANDARD" -> due.compareTo(valueOf(500)) >= 0 ? 0 : 30;
            case "EXPRESS" -> {
                if (grams>20000 || !Set.of("rabat","salé","témara","sale","temara").contains(city.strip().toLowerCase(Locale.ROOT)))
                    throw new IllegalArgumentException("EXPRESS");
                yield 70;
            }
            case "POINT_RELAIS" -> {
                if (grams>30000) throw new IllegalArgumentException("WEIGHT");
                yield 20;
            }
            default -> throw new IllegalArgumentException("INVALID");
        };
        return new Quote(lines,sum,tierSaving,code,best,points,due.divide(valueOf(6),2,RoundingMode.HALF_UP),
            shipping,due.add(valueOf(shipping)),due.intValue()/100,grams);
    }
}
