package cn.lili.controller.goods;

import cn.lili.common.enums.ResultUtil;
import cn.lili.common.vo.PageVO;
import cn.lili.common.vo.ResultMessage;
import cn.lili.modules.search.entity.dos.GoodsIndex;
import cn.lili.modules.search.entity.dto.SelectorOptions;
import cn.lili.modules.search.spi.GoodsSearchEngineRegistry;
import io.swagger.v3.oas.annotations.Operation;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

/** 买家首页只返回商品卡片和可用分类，不序列化商品详情及促销内部数据。 */
@RestController
@RequestMapping("/buyer/goods/storefront")
@RequiredArgsConstructor
public class StorefrontBuyerController {
    private static final int CARD_LIMIT = 8;
    private final GoodsSearchEngineRegistry registry;

    public record Card(String id, String goodsId, String goodsName, String storeId, String storeName,
                       String thumbnail, BigDecimal displayPrice) { }

    public record Department(String path, String name) { }

    @Operation(summary = "首页商品，支持推荐、销量和上新排序")
    @GetMapping("/picks")
    public ResultMessage<List<Card>> picks(@RequestParam(defaultValue = "") String sort) {
        PageVO page = new PageVO();
        page.setNotConvert(true);
        page.setPageNumber(1);
        boolean ranked = "buyCount".equals(sort) || "releaseTime".equals(sort);
        if (ranked) {
            page.setSort(sort);
            page.setOrder("desc");
        }
        page.setPageSize(CARD_LIMIT * 2);
        return ResultUtil.data(cards(registry.activeEngine().storefrontPicks(page), !ranked));
    }

    /** 多个规格只留排序最靠前的一个，推荐位先给不同店铺各一个曝光位。 */
    static List<Card> cards(List<GoodsIndex> goods, boolean diversify) {
        Set<String> products = new HashSet<>();
        Set<String> stores = new HashSet<>();
        List<GoodsIndex> preferred = new ArrayList<>();
        List<GoodsIndex> remainder = new ArrayList<>();
        for (GoodsIndex item : goods) {
            if (item == null || item.getId() == null || item.getGoodsId() == null
                    || item.getPrice() == null || !products.add(item.getGoodsId())) {
                continue;
            }
            if (diversify && !stores.add(item.getStoreId())) {
                remainder.add(item);
            } else {
                preferred.add(item);
            }
        }
        preferred.addAll(remainder);
        return preferred.stream().limit(CARD_LIMIT).map(StorefrontBuyerController::card).toList();
    }

    private static Card card(GoodsIndex item) {
        BigDecimal price = item.getPrice();
        // 与买家端 goodsDisplayPrice 保持一致，拼团等活动价格不作为默认售价。
        if (item.getPromotionPrice() != null && item.getPromotionPrice().signum() > 0
                && item.getPromotionMapJson() != null) {
            var promotions = item.getPromotionMap();
            if (promotions != null && promotions.keySet().stream().anyMatch(k -> k.startsWith("SINGLE_REDUCTION-"))) {
                price = item.getPromotionPrice();
            }
        }
        return new Card(item.getId(), item.getGoodsId(), item.getGoodsName(), item.getStoreId(),
                item.getStoreName(), item.getThumbnail(), price);
    }

    @Operation(summary = "包含可见商品的分类，用于生成首页快捷入口")
    @GetMapping("/categories")
    public ResultMessage<List<Department>> categories() {
        return ResultUtil.data(registry.activeEngine().storefrontCategories().stream()
                .filter(option -> option.getName() != null && option.getValue() != null)
                .filter(option -> !option.getName().equals(option.getValue()))
                .map(StorefrontBuyerController::department)
                .filter(item -> !item.name().isBlank())
                .distinct()
                .sorted(Comparator.comparing(Department::path))
                .toList());
    }

    private static Department department(SelectorOptions option) {
        String name = option.getName();
        return new Department(option.getValue(), name.substring(name.lastIndexOf(',') + 1).strip());
    }
}
