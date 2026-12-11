package group8.resort.web;

import java.time.LocalDate;
import java.util.Arrays;
import java.util.List;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.util.UriComponentsBuilder;

final class CatalogueQuery {
    private static final List<String> STAY = List.of("checkIn", "checkOut", "guests");
    private static final List<String> FILTERS = List.of("type", "theme", "minPrice", "maxPrice", "amenity", "availability", "sort");

    private CatalogueQuery() {}

    static MultiValueMap<String, String> stay(MultiValueMap<String, String> source) {
        return select(source, STAY);
    }

    static MultiValueMap<String, String> filters(MultiValueMap<String, String> source) {
        var query = select(source, FILTERS);
        if (query.containsKey("amenity")) {
            query.computeIfPresent("amenity", (name, values) -> values.stream()
                .flatMap(value -> Arrays.stream(value.split(",")))
                .map(String::trim)
                .filter(value -> !value.isEmpty())
                .distinct()
                .toList());
        }
        return query;
    }

    static MultiValueMap<String, String> withStay(MultiValueMap<String, String> source, LocalDate in, LocalDate out, int guests) {
        var query = filters(source);
        if (in != null) query.set("checkIn", in.toString());
        if (out != null) query.set("checkOut", out.toString());
        query.set("guests", Integer.toString(guests));
        return query;
    }

    static String link(String path, MultiValueMap<String, String> source) {
        var query = stay(source);
        query.addAll(filters(source));
        return UriComponentsBuilder.fromPath(path).queryParams(query).build().encode().toUriString();
    }

    private static MultiValueMap<String, String> select(MultiValueMap<String, String> source, List<String> names) {
        var result = new LinkedMultiValueMap<String, String>();
        for (String name : names) {
            List<String> values = source.get(name);
            if (values == null) continue;
            var present = values.stream().filter(value -> !value.isBlank()).toList();
            if (!present.isEmpty()) result.put(name, present);
        }
        return result;
    }
}
