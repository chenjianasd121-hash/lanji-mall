package cn.lili.controller.goods;

import cn.lili.common.vo.PageVO;
import cn.lili.modules.search.entity.dos.GoodsIndex;
import cn.lili.modules.search.entity.dto.SelectorOptions;
import cn.lili.modules.search.spi.GoodsSearchEngine;
import cn.lili.modules.search.spi.GoodsSearchEngineRegistry;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.IntStream;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class StorefrontBuyerControllerTest {
    private GoodsIndex item(String id, String goodsId, String store) {
        return new GoodsIndex().setId(id).setGoodsId(goodsId).setStoreId(store)
                .setGoodsName("示例").setPrice(BigDecimal.TEN);
    }

    @Test
    void preservesBestVariantAndDiversifiesOnlyRecommendations() {
        var items = List.of(item("a","1","A"), item("b","1","A"),
                item("c","2","A"), item("d","3","B"));
        assertEquals(List.of("a","d","c"), StorefrontBuyerController.cards(items, true).stream()
                .map(StorefrontBuyerController.Card::id).toList());
        assertEquals(List.of("a","c","d"), StorefrontBuyerController.cards(items, false).stream()
                .map(StorefrontBuyerController.Card::id).toList());
    }

    @Test
    void ignoresUnrelatedPromotionPricesAndLimitsCards() {
        var items = IntStream.range(0, 15).mapToObj(i -> item("sku"+i,"g"+i,"s")
                .setPromotionPrice(BigDecimal.ONE).setPromotionMapJson("{}")).toList();
        var cards = StorefrontBuyerController.cards(items, true);
        assertEquals(8, cards.size());
        assertEquals(BigDecimal.TEN, cards.getFirst().displayPrice());
    }

    @Test
    void delegatesOnlyAllowedSortKeysAndBoundsCandidateCount() {
        var registry = mock(GoodsSearchEngineRegistry.class);
        var engine = mock(GoodsSearchEngine.class);
        when(registry.activeEngine()).thenReturn(engine);
        when(engine.storefrontPicks(any())).thenReturn(List.of());
        var controller = new StorefrontBuyerController(registry);
        controller.picks("releaseTime");
        controller.picks("unknown");
        var queries = ArgumentCaptor.forClass(PageVO.class);
        verify(engine, times(2)).storefrontPicks(queries.capture());
        assertEquals("releaseTime", queries.getAllValues().getFirst().getSort());
        assertNull(queries.getValue().getSort());
        assertEquals(16, queries.getValue().getPageSize());
    }

    @Test
    void ignoresMissingCategoryNamesAndNormalizesLeafNames() {
        var registry = mock(GoodsSearchEngineRegistry.class);
        var engine = mock(GoodsSearchEngine.class);
        when(registry.activeEngine()).thenReturn(engine);
        var active = new SelectorOptions();
        active.setName("服装,休闲鞋\t");
        active.setValue("11,22");
        var stale = new SelectorOptions();
        stale.setName("11,30");
        stale.setValue("11,30");
        when(engine.storefrontCategories()).thenReturn(List.of(active,active,stale));
        assertEquals(List.of(new StorefrontBuyerController.Department("11,22","休闲鞋")),
                new StorefrontBuyerController(registry).categories().getResult());
    }
}
