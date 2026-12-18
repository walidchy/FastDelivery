FROM eclipse-temurin:21-jdk AS build
WORKDIR /src
COPY .mvn .mvn
COPY mvnw pom.xml ./
COPY src src
RUN sh mvnw -B -ntp package -DskipTests

FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=build /src/target/fastdelivery-*.jar /app/service.jar
USER 10001
ENTRYPOINT ["java","-Xmx512m","-jar","/app/service.jar"]
