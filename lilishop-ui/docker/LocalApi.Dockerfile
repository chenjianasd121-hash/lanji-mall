FROM maven:3.9.9-eclipse-temurin-21 AS build
WORKDIR /build
COPY pom.xml lombok.config ./
COPY framework framework
COPY plugins plugins
COPY config/checkstyle config/checkstyle
COPY buyer-api buyer-api
COPY manager-api manager-api
COPY im-api im-api
RUN --mount=type=cache,target=/root/.m2 mvn -B -ntp -pl buyer-api,manager-api -am package \
    -Dtest=StorefrontBuyerControllerTest,GoodsSearchServiceImplTest,GoodsSearchQueryTest,GoodsSearchSelectorTest,GoodsSearchStockVisibilityTest,GoodsSearchEngineRegistryTest \
    -Dsurefire.failIfNoSpecifiedTests=false

FROM eclipse-temurin:21-jre
ARG MODULE
WORKDIR /app
COPY --from=build /build/${MODULE}/target/${MODULE}-5.1.1.jar /app/app.jar
RUN chown 10001:10001 /app
USER 10001:10001
ENTRYPOINT ["java", "-Xms128m", "-Xmx640m", "-jar", "app.jar"]
