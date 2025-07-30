-- MySQL dump 10.13  Distrib 8.0.19, for Win64 (x86_64)
--
-- Host: localhost    Database: pos
-- ------------------------------------------------------
-- Server version	8.4.5

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `areas`
--

DROP TABLE IF EXISTS `areas`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `areas` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=26 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `areas`
--

LOCK TABLES `areas` WRITE;
/*!40000 ALTER TABLE `areas` DISABLE KEYS */;
INSERT INTO `areas` VALUES (20,'สวน'),(24,'ZONE1');
/*!40000 ALTER TABLE `areas` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `bill_buffets`
--

DROP TABLE IF EXISTS `bill_buffets`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `bill_buffets` (
  `id` int NOT NULL AUTO_INCREMENT,
  `bill_id` int NOT NULL,
  `buffet_id` int NOT NULL,
  `quantity` int NOT NULL DEFAULT '1',
  PRIMARY KEY (`id`),
  KEY `bill_id` (`bill_id`),
  KEY `buffet_id` (`buffet_id`),
  CONSTRAINT `bill_buffets_ibfk_1` FOREIGN KEY (`bill_id`) REFERENCES `bill_headers` (`id`) ON DELETE CASCADE,
  CONSTRAINT `bill_buffets_ibfk_2` FOREIGN KEY (`buffet_id`) REFERENCES `buffets` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=58 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `bill_buffets`
--

LOCK TABLES `bill_buffets` WRITE;
/*!40000 ALTER TABLE `bill_buffets` DISABLE KEYS */;
INSERT INTO `bill_buffets` VALUES (42,165,31,2),(43,166,31,2),(44,167,31,2),(45,171,32,2),(46,172,31,2),(47,173,31,2),(48,174,31,2),(49,175,31,2),(50,176,31,2),(51,177,31,2),(52,178,31,2),(53,179,31,2),(54,180,31,2),(55,181,31,2),(56,182,31,2),(57,193,31,2);
/*!40000 ALTER TABLE `bill_buffets` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `bill_headers`
--

DROP TABLE IF EXISTS `bill_headers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `bill_headers` (
  `id` int NOT NULL AUTO_INCREMENT,
  `bill_name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `user_id` int DEFAULT NULL,
  `username` varchar(100) NOT NULL,
  `user_name` varchar(255) NOT NULL,
  `table_id` int DEFAULT NULL,
  `table_name` varchar(50) NOT NULL,
  `area_name` varchar(100) NOT NULL,
  `subtotal_price` decimal(10,2) NOT NULL DEFAULT '0.00',
  `vat_percent` int DEFAULT '0',
  `vat_amount` decimal(10,2) DEFAULT '0.00',
  `vat_mode` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT 'exclude',
  `service_charge_percent` int DEFAULT '0',
  `service_charge_amount` decimal(10,2) DEFAULT '0.00',
  `rounding_mode` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT 'none',
  `rounding_amount` decimal(10,2) DEFAULT '0.00',
  `total_price` decimal(10,2) NOT NULL DEFAULT '0.00',
  `final_price` decimal(10,2) NOT NULL DEFAULT '0.00',
  `status` enum('pending','completed') CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL DEFAULT 'pending',
  `created_at` datetime DEFAULT NULL,
  `close_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `bill_headers_users_FK` (`user_id`),
  KEY `bill_headers_tables_FK` (`table_id`),
  CONSTRAINT `bill_headers_tables_FK` FOREIGN KEY (`table_id`) REFERENCES `tables` (`id`) ON DELETE SET NULL ON UPDATE RESTRICT,
  CONSTRAINT `bill_headers_users_FK` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE RESTRICT
) ENGINE=InnoDB AUTO_INCREMENT=199 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `bill_headers`
--

LOCK TABLES `bill_headers` WRITE;
/*!40000 ALTER TABLE `bill_headers` DISABLE KEYS */;
INSERT INTO `bill_headers` VALUES (165,'BLL28072501',1,'652020','Tonkla',119,'Z101','ZONE1',398.00,7,29.68,'include',14,55.72,'none',0.00,453.72,453.72,'completed','2025-07-28 20:57:04','2025-07-28 21:09:23'),(166,'BLL28072502',1,'652020','Tonkla',119,'Z101','ZONE1',398.00,7,26.04,'include',14,55.72,'nearest',0.00,453.72,0.00,'completed','2025-07-28 21:09:32','2025-07-28 21:09:35'),(167,'BLL28072503',1,'652020','Tonkla',119,'Z101','ZONE1',398.00,7,29.68,'include',14,55.72,'nearest',-0.02,453.72,453.70,'completed','2025-07-28 21:10:26','2025-07-28 21:16:24'),(168,'BLL28072504',1,'652020','Tonkla',119,'Z101','ZONE1',110.00,7,8.20,'include',14,15.40,'nearest',0.00,125.40,125.40,'completed','2025-07-28 21:16:32','2025-07-28 21:19:08'),(169,'BLL28072505',1,'652020','Tonkla',119,'Z101','ZONE1',220.00,7,16.41,'include',14,30.80,'nearest',0.20,250.80,251.00,'completed','2025-07-28 21:19:10','2025-07-28 21:19:41'),(170,'BLL28072506',1,'652020','Tonkla',119,'Z101','ZONE1',50.00,7,3.73,'include',14,7.00,'up',0.00,57.00,57.00,'completed','2025-07-28 21:19:43','2025-07-28 21:20:40'),(171,'BLL28072507',1,'652020','Tonkla',119,'Z101','ZONE1',598.00,7,47.72,'exclude',14,83.72,'up',0.00,729.44,0.00,'completed','2025-07-28 22:18:03','2025-07-28 22:22:23'),(172,'BLL28072508',1,'652020','Tonkla',119,'Z101','ZONE1',398.00,7,31.76,'exclude',14,55.72,'up',0.52,485.48,486.00,'completed','2025-07-28 22:22:27','2025-07-28 22:30:53'),(173,'BLL28072509',1,'652020','Tonkla',119,'Z101','ZONE1',398.00,7,31.76,'exclude',14,55.72,'none',0.00,485.48,485.48,'completed','2025-07-28 22:33:23','2025-07-28 22:33:39'),(174,'BLL29072501',1,'652020','Tonkla',119,'Z101','ZONE1',398.00,7,31.76,'exclude',14,55.72,'none',0.00,485.48,485.48,'completed','2025-07-29 14:04:10','2025-07-29 14:04:22'),(175,'BLL29072502',1,'652020','Tonkla',119,'Z101','ZONE1',398.00,7,31.76,'exclude',14,55.72,'none',0.00,485.48,485.48,'completed','2025-07-29 14:04:32','2025-07-29 14:04:37'),(176,'BLL29072503',1,'652020','Tonkla',119,'Z101','ZONE1',398.00,7,31.76,'exclude',14,55.72,'none',0.00,485.48,485.48,'completed','2025-07-29 14:04:40','2025-07-29 14:05:40'),(177,'BLL29072504',1,'652020','Tonkla',120,'Z102','ZONE1',398.00,7,31.76,'exclude',14,55.72,'none',0.00,485.48,485.48,'completed','2025-07-29 14:04:51','2025-07-29 14:06:01'),(178,'BLL29072505',1,'652020','Tonkla',119,'Z101','ZONE1',398.00,7,31.76,'exclude',14,55.72,'none',0.00,485.48,485.48,'completed','2025-07-29 14:05:45','2025-07-29 14:05:59'),(179,'BLL29072506',1,'652020','Tonkla',119,'Z101','ZONE1',398.00,7,31.76,'exclude',14,55.72,'none',0.00,485.48,485.48,'completed','2025-07-29 15:02:20','2025-07-29 15:03:22'),(180,'BLL29072507',1,'652020','Tonkla',119,'Z101','ZONE1',398.00,7,31.76,'exclude',14,55.72,'none',0.00,485.48,485.48,'completed','2025-07-29 15:04:00','2025-07-29 15:07:28'),(181,'BLL29072508',1,'652020','Tonkla',119,'Z101','ZONE1',398.00,7,31.76,'exclude',14,55.72,'none',0.00,485.48,485.48,'completed','2025-07-29 15:07:31','2025-07-29 15:15:53'),(182,'BLL29072509',1,'652020','Tonkla',119,'Z101','ZONE1',478.00,7,38.14,'exclude',14,66.92,'none',0.00,583.06,583.06,'completed','2025-07-29 15:15:57','2025-07-29 15:19:10'),(183,'BLL29072510',1,'652020','Tonkla',119,'Z101','ZONE1',110.00,7,8.78,'exclude',14,15.40,'none',0.00,134.18,134.18,'completed','2025-07-29 15:19:16','2025-07-29 15:19:45'),(184,'BLL29072511',1,'652020','Tonkla',119,'Z101','ZONE1',220.00,7,16.41,'include',14,30.80,'none',0.00,250.80,250.80,'completed','2025-07-29 15:19:53','2025-07-29 15:20:38'),(185,'BLL29072512',1,'652020','Tonkla',119,'Z101','ZONE1',0.00,7,0.00,'include',14,0.00,'none',0.00,0.00,0.00,'completed','2025-07-29 15:21:04','2025-07-29 15:30:49'),(186,'BLL29072513',1,'652020','Tonkla',119,'Z101','ZONE1',0.00,7,0.00,'include',14,0.00,'none',0.00,0.00,0.00,'completed','2025-07-29 15:31:09','2025-07-30 15:24:27'),(187,'BLL29072514',1,'652020','Tonkla',120,'Z102','ZONE1',0.00,7,0.00,'include',14,0.00,'none',0.00,0.00,0.00,'completed','2025-07-29 15:47:51','2025-07-30 15:24:29'),(188,'BLL30072501',1,'652020','Tonkla',119,'Z101','ZONE1',100.00,7,7.46,'include',14,14.00,'none',0.00,114.00,114.00,'completed','2025-07-30 15:24:41','2025-07-30 15:25:04'),(189,'BLL30072502',1,'652020','Tonkla',119,'Z101','ZONE1',450.00,7,33.56,'include',14,63.00,'none',0.00,513.00,513.00,'completed','2025-07-30 15:27:31','2025-07-30 16:29:58'),(190,'BLL30072503',1,'652020','Tonkla',120,'Z102','ZONE1',0.00,7,0.00,'include',14,0.00,'none',0.00,0.00,0.00,'completed','2025-07-30 16:25:33','2025-07-30 16:25:36'),(191,'BLL30072504',1,'652020','Tonkla',119,'Z101','ZONE1',0.00,7,0.00,'include',14,0.00,'none',0.00,0.00,0.00,'completed','2025-07-30 16:31:11','2025-07-30 16:33:20'),(192,'BLL30072505',1,'652020','Tonkla',119,'Z101','ZONE1',50.00,7,3.73,'include',14,7.00,'none',0.00,57.00,57.00,'completed','2025-07-30 16:37:14','2025-07-30 16:38:32'),(193,'BLL30072506',1,'652020','Tonkla',119,'Z101','ZONE1',398.00,7,26.04,'include',14,55.72,'none',0.00,453.72,453.72,'completed','2025-07-30 16:38:42','2025-07-30 16:38:45'),(194,'BLL30072507',1,'652020','Tonkla',119,'Z101','ZONE1',0.00,7,0.00,'include',14,0.00,'none',0.00,0.00,0.00,'completed','2025-07-30 16:41:26','2025-07-30 16:42:04'),(195,'BLL30072508',1,'652020','Tonkla',119,'Z101','ZONE1',0.00,7,0.00,'include',14,0.00,'none',0.00,0.00,0.00,'completed','2025-07-30 16:42:06','2025-07-30 16:42:21'),(196,'BLL30072509',1,'652020','Tonkla',119,'Z101','ZONE1',0.00,7,0.00,'include',14,0.00,'none',0.00,0.00,0.00,'completed','2025-07-30 16:42:22','2025-07-30 16:45:21'),(197,'BLL30072510',1,'652020','Tonkla',119,'Z101','ZONE1',0.00,7,0.00,'include',14,0.00,'none',0.00,0.00,0.00,'completed','2025-07-30 16:45:26','2025-07-30 16:45:38'),(198,'BLL30072511',1,'652020','Tonkla',119,'Z101','ZONE1',0.00,7,0.00,'include',14,0.00,'none',0.00,0.00,0.00,'completed','2025-07-30 16:52:01','2025-07-30 17:02:03');
/*!40000 ALTER TABLE `bill_headers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `bill_item_choices`
--

DROP TABLE IF EXISTS `bill_item_choices`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `bill_item_choices` (
  `id` int NOT NULL AUTO_INCREMENT,
  `bill_item_id` int NOT NULL,
  `choice_id` int DEFAULT NULL,
  `choice_label` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `bill_item_id` (`bill_item_id`),
  KEY `choice_id` (`choice_id`),
  CONSTRAINT `bill_item_choices_billitem_FK` FOREIGN KEY (`bill_item_id`) REFERENCES `bill_items` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT,
  CONSTRAINT `bill_item_choices_choice_FK` FOREIGN KEY (`choice_id`) REFERENCES `choices` (`id`) ON DELETE SET NULL ON UPDATE RESTRICT
) ENGINE=InnoDB AUTO_INCREMENT=136 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `bill_item_choices`
--

LOCK TABLES `bill_item_choices` WRITE;
/*!40000 ALTER TABLE `bill_item_choices` DISABLE KEYS */;
INSERT INTO `bill_item_choices` VALUES (130,153,62,'กุ้ง'),(131,153,104,'ไข่เจียว'),(132,156,62,'กุ้ง'),(133,156,104,'ไข่เจียว'),(134,160,62,'กุ้ง'),(135,160,104,'ไข่เจียว');
/*!40000 ALTER TABLE `bill_item_choices` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `bill_items`
--

DROP TABLE IF EXISTS `bill_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `bill_items` (
  `id` int NOT NULL AUTO_INCREMENT,
  `bill_id` int NOT NULL,
  `menu_id` int DEFAULT NULL,
  `menu_name` varchar(255) NOT NULL,
  `quantity` int NOT NULL DEFAULT '1',
  `total_price` decimal(10,2) NOT NULL DEFAULT '0.00',
  `note` text,
  PRIMARY KEY (`id`),
  KEY `bill_id` (`bill_id`),
  KEY `menu_id` (`menu_id`),
  CONSTRAINT `bill_items_bill_FK` FOREIGN KEY (`bill_id`) REFERENCES `bill_headers` (`id`) ON DELETE CASCADE,
  CONSTRAINT `bill_items_menu_FK` FOREIGN KEY (`menu_id`) REFERENCES `menus` (`id`) ON DELETE SET NULL ON UPDATE RESTRICT
) ENGINE=InnoDB AUTO_INCREMENT=169 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `bill_items`
--

LOCK TABLES `bill_items` WRITE;
/*!40000 ALTER TABLE `bill_items` DISABLE KEYS */;
INSERT INTO `bill_items` VALUES (133,165,NULL,'[บุฟเฟ่ต์] 199',2,398.00,NULL),(134,165,67,'หมู',1,0.00,NULL),(135,166,NULL,'[บุฟเฟ่ต์] 199',2,398.00,NULL),(136,167,NULL,'[บุฟเฟ่ต์] 199',2,398.00,NULL),(137,167,67,'หมู',3,0.00,NULL),(138,168,68,'ไก่',1,50.00,NULL),(139,168,67,'หมู',1,60.00,NULL),(140,169,68,'ไก่',2,100.00,NULL),(141,169,67,'หมู',2,120.00,NULL),(142,170,68,'ไก่',1,50.00,NULL),(143,171,NULL,'[บุฟเฟ่ต์] 299',2,598.00,NULL),(144,172,NULL,'[บุฟเฟ่ต์] 199',2,398.00,NULL),(145,173,NULL,'[บุฟเฟ่ต์] 199',2,398.00,NULL),(146,174,NULL,'[บุฟเฟ่ต์] 199',2,398.00,NULL),(147,175,NULL,'[บุฟเฟ่ต์] 199',2,398.00,NULL),(148,176,NULL,'[บุฟเฟ่ต์] 199',2,398.00,NULL),(149,177,NULL,'[บุฟเฟ่ต์] 199',2,398.00,NULL),(150,178,NULL,'[บุฟเฟ่ต์] 199',2,398.00,NULL),(151,179,NULL,'[บุฟเฟ่ต์] 199',2,398.00,NULL),(152,179,68,'ไก่',2,0.00,NULL),(153,179,42,'กะเพรา',1,80.00,NULL),(154,180,NULL,'[บุฟเฟ่ต์] 199',2,398.00,NULL),(155,180,67,'หมู',2,0.00,NULL),(156,180,42,'กะเพรา',2,160.00,NULL),(157,181,NULL,'[บุฟเฟ่ต์] 199',2,398.00,NULL),(158,181,67,'หมู',2,0.00,NULL),(159,182,NULL,'[บุฟเฟ่ต์] 199',2,398.00,NULL),(160,182,42,'กะเพรา',1,80.00,NULL),(161,183,68,'ไก่',1,50.00,NULL),(162,183,67,'หมู',1,60.00,NULL),(163,184,68,'ไก่',2,100.00,NULL),(164,184,67,'หมู',2,120.00,NULL),(165,188,68,'ไก่',2,100.00,NULL),(166,189,68,'ไก่',9,450.00,NULL),(167,192,68,'ไก่',1,50.00,NULL),(168,193,NULL,'[บุฟเฟ่ต์] 199',2,398.00,NULL);
/*!40000 ALTER TABLE `bill_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `buffet_menu_items`
--

DROP TABLE IF EXISTS `buffet_menu_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `buffet_menu_items` (
  `id` int NOT NULL AUTO_INCREMENT,
  `buffet_id` int NOT NULL,
  `menu_id` int NOT NULL,
  `is_buffet_included` tinyint(1) NOT NULL DEFAULT '1',
  PRIMARY KEY (`id`),
  UNIQUE KEY `buffet_menu_items_buffet_id_IDX` (`buffet_id`,`menu_id`) USING BTREE,
  KEY `menu_id` (`menu_id`),
  CONSTRAINT `buffet_menu_items_ibfk_1` FOREIGN KEY (`buffet_id`) REFERENCES `buffets` (`id`) ON DELETE CASCADE,
  CONSTRAINT `buffet_menu_items_ibfk_2` FOREIGN KEY (`menu_id`) REFERENCES `menus` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=167 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `buffet_menu_items`
--

LOCK TABLES `buffet_menu_items` WRITE;
/*!40000 ALTER TABLE `buffet_menu_items` DISABLE KEYS */;
INSERT INTO `buffet_menu_items` VALUES (162,31,68,1),(163,31,67,1),(164,31,42,0),(166,32,67,0);
/*!40000 ALTER TABLE `buffet_menu_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `buffets`
--

DROP TABLE IF EXISTS `buffets`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `buffets` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `price` decimal(10,2) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=33 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `buffets`
--

LOCK TABLES `buffets` WRITE;
/*!40000 ALTER TABLE `buffets` DISABLE KEYS */;
INSERT INTO `buffets` VALUES (31,'199',199.00),(32,'299',299.00);
/*!40000 ALTER TABLE `buffets` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `cart_item_choices`
--

DROP TABLE IF EXISTS `cart_item_choices`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `cart_item_choices` (
  `id` int NOT NULL AUTO_INCREMENT,
  `cart_item_id` int NOT NULL,
  `choice_id` int NOT NULL,
  PRIMARY KEY (`id`),
  KEY `cart_item_id` (`cart_item_id`),
  KEY `choice_id` (`choice_id`),
  CONSTRAINT `cart_item_choices_ibfk_1` FOREIGN KEY (`cart_item_id`) REFERENCES `cart_items` (`id`) ON DELETE CASCADE,
  CONSTRAINT `cart_item_choices_ibfk_2` FOREIGN KEY (`choice_id`) REFERENCES `choices` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=271 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cart_item_choices`
--

LOCK TABLES `cart_item_choices` WRITE;
/*!40000 ALTER TABLE `cart_item_choices` DISABLE KEYS */;
/*!40000 ALTER TABLE `cart_item_choices` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `cart_items`
--

DROP TABLE IF EXISTS `cart_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `cart_items` (
  `id` int NOT NULL AUTO_INCREMENT,
  `table_id` int NOT NULL,
  `menu_id` int NOT NULL,
  `quantity` int NOT NULL DEFAULT '1',
  `total_price` decimal(10,2) NOT NULL DEFAULT '0.00',
  `note` text,
  `created_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `table_id` (`table_id`),
  KEY `menu_id` (`menu_id`),
  CONSTRAINT `cart_items_ibfk_1` FOREIGN KEY (`table_id`) REFERENCES `tables` (`id`) ON DELETE CASCADE,
  CONSTRAINT `cart_items_ibfk_2` FOREIGN KEY (`menu_id`) REFERENCES `menus` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=532 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cart_items`
--

LOCK TABLES `cart_items` WRITE;
/*!40000 ALTER TABLE `cart_items` DISABLE KEYS */;
/*!40000 ALTER TABLE `cart_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `choice_groups`
--

DROP TABLE IF EXISTS `choice_groups`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `choice_groups` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `is_required` tinyint(1) DEFAULT '0',
  `is_multiple` tinyint(1) DEFAULT '0',
  `max_choices` int DEFAULT '1',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=37 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `choice_groups`
--

LOCK TABLES `choice_groups` WRITE;
/*!40000 ALTER TABLE `choice_groups` DISABLE KEYS */;
INSERT INTO `choice_groups` VALUES (19,'ไข่',0,0,1),(22,'เนื้อสัตว์',1,0,1),(26,'ผงปรุงรส',0,1,1);
/*!40000 ALTER TABLE `choice_groups` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `choices`
--

DROP TABLE IF EXISTS `choices`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `choices` (
  `id` int NOT NULL AUTO_INCREMENT,
  `group_id` int DEFAULT NULL,
  `label` varchar(100) NOT NULL,
  `price_mode` enum('default','add') DEFAULT 'default',
  `extra_price` decimal(10,2) DEFAULT '0.00',
  `available` tinyint(1) NOT NULL DEFAULT '1',
  PRIMARY KEY (`id`),
  KEY `group_id` (`group_id`),
  CONSTRAINT `choices_ibfk_1` FOREIGN KEY (`group_id`) REFERENCES `choice_groups` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=105 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `choices`
--

LOCK TABLES `choices` WRITE;
/*!40000 ALTER TABLE `choices` DISABLE KEYS */;
INSERT INTO `choices` VALUES (60,22,'หมู','default',0.00,1),(61,22,'ไก่','default',0.00,1),(62,22,'กุ้ง','add',10.00,1),(66,26,'ชีส','default',0.00,1),(67,26,'ปาปิก้า','default',0.00,1),(68,26,'สาหร่าย','default',0.00,1),(103,19,'ไข่ดาว','add',10.00,1),(104,19,'ไข่เจียว','add',10.00,1);
/*!40000 ALTER TABLE `choices` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `menu_categories`
--

DROP TABLE IF EXISTS `menu_categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `menu_categories` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `sort_order` int NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=35 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `menu_categories`
--

LOCK TABLES `menu_categories` WRITE;
/*!40000 ALTER TABLE `menu_categories` DISABLE KEYS */;
INSERT INTO `menu_categories` VALUES (27,'จานหลัก',0),(28,'ของทานเล่น',1),(29,'ของหวาน',2);
/*!40000 ALTER TABLE `menu_categories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `menu_choice_groups`
--

DROP TABLE IF EXISTS `menu_choice_groups`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `menu_choice_groups` (
  `id` int NOT NULL AUTO_INCREMENT,
  `menu_id` int NOT NULL,
  `choice_group_id` int NOT NULL,
  PRIMARY KEY (`id`),
  KEY `menu_id` (`menu_id`),
  KEY `choice_group_id` (`choice_group_id`),
  CONSTRAINT `menu_choice_groups_ibfk_1` FOREIGN KEY (`menu_id`) REFERENCES `menus` (`id`) ON DELETE CASCADE,
  CONSTRAINT `menu_choice_groups_ibfk_2` FOREIGN KEY (`choice_group_id`) REFERENCES `choice_groups` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=72 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `menu_choice_groups`
--

LOCK TABLES `menu_choice_groups` WRITE;
/*!40000 ALTER TABLE `menu_choice_groups` DISABLE KEYS */;
INSERT INTO `menu_choice_groups` VALUES (70,42,19),(71,42,22);
/*!40000 ALTER TABLE `menu_choice_groups` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `menus`
--

DROP TABLE IF EXISTS `menus`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `menus` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(150) NOT NULL,
  `description` text,
  `price` decimal(10,2) NOT NULL DEFAULT '0.00',
  `category_id` int NOT NULL,
  `image_url` text,
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  PRIMARY KEY (`id`),
  KEY `category_id` (`category_id`),
  CONSTRAINT `menus_ibfk_1` FOREIGN KEY (`category_id`) REFERENCES `menu_categories` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=70 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `menus`
--

LOCK TABLES `menus` WRITE;
/*!40000 ALTER TABLE `menus` DISABLE KEYS */;
INSERT INTO `menus` VALUES (42,'กะเพรา','',60.00,27,'01-1751534512009.jpg',1),(67,'หมู','',60.00,27,NULL,1),(68,'ไก่','',50.00,29,NULL,1);
/*!40000 ALTER TABLE `menus` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `notification`
--

DROP TABLE IF EXISTS `notification`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `notification` (
  `id` int NOT NULL AUTO_INCREMENT,
  `table_id` int DEFAULT NULL,
  `table_name` varchar(100) NOT NULL,
  `area` varchar(100) NOT NULL,
  `note` varchar(100) NOT NULL,
  `created_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `notification_tables_FK` (`table_id`),
  CONSTRAINT `notification_tables_FK` FOREIGN KEY (`table_id`) REFERENCES `tables` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT
) ENGINE=InnoDB AUTO_INCREMENT=59 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `notification`
--

LOCK TABLES `notification` WRITE;
/*!40000 ALTER TABLE `notification` DISABLE KEYS */;
/*!40000 ALTER TABLE `notification` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `order_item_choices`
--

DROP TABLE IF EXISTS `order_item_choices`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `order_item_choices` (
  `id` int NOT NULL AUTO_INCREMENT,
  `order_item_id` int NOT NULL,
  `choice_id` int DEFAULT NULL,
  `choice_label` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `order_item_id` (`order_item_id`),
  KEY `choice_id` (`choice_id`),
  CONSTRAINT `order_item_choices_ibfk_1` FOREIGN KEY (`order_item_id`) REFERENCES `order_items` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT,
  CONSTRAINT `order_item_choices_ibfk_2` FOREIGN KEY (`choice_id`) REFERENCES `choices` (`id`) ON DELETE SET NULL ON UPDATE RESTRICT
) ENGINE=InnoDB AUTO_INCREMENT=132 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `order_item_choices`
--

LOCK TABLES `order_item_choices` WRITE;
/*!40000 ALTER TABLE `order_item_choices` DISABLE KEYS */;
INSERT INTO `order_item_choices` VALUES (128,196,62,'กุ้ง'),(129,196,104,'ไข่เจียว'),(130,199,62,'กุ้ง'),(131,199,104,'ไข่เจียว');
/*!40000 ALTER TABLE `order_item_choices` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `order_items`
--

DROP TABLE IF EXISTS `order_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `order_items` (
  `id` int NOT NULL AUTO_INCREMENT,
  `order_id` int NOT NULL,
  `menu_id` int DEFAULT NULL,
  `menu_name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `quantity` int NOT NULL DEFAULT '1',
  `total_price` decimal(10,2) NOT NULL DEFAULT '0.00',
  `note` text,
  `created_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `order_id` (`order_id`),
  KEY `menu_id` (`menu_id`),
  CONSTRAINT `order_items_ibfk_1` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE,
  CONSTRAINT `order_items_menus_FK` FOREIGN KEY (`menu_id`) REFERENCES `menus` (`id`) ON DELETE SET NULL ON UPDATE RESTRICT
) ENGINE=InnoDB AUTO_INCREMENT=219 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `order_items`
--

LOCK TABLES `order_items` WRITE;
/*!40000 ALTER TABLE `order_items` DISABLE KEYS */;
INSERT INTO `order_items` VALUES (195,163,67,'หมู',1,0.00,NULL,'2025-07-29 15:05:47'),(196,164,42,'กะเพรา',1,80.00,NULL,'2025-07-29 15:06:11'),(197,165,67,'หมู',1,0.00,NULL,'2025-07-29 15:07:34'),(198,166,67,'หมู',1,0.00,NULL,'2025-07-29 15:15:33'),(199,167,42,'กะเพรา',1,80.00,NULL,'2025-07-29 15:16:28'),(200,168,68,'ไก่',1,50.00,NULL,'2025-07-29 15:19:20'),(201,168,67,'หมู',1,60.00,NULL,'2025-07-29 15:19:20'),(202,169,68,'ไก่',2,100.00,NULL,'2025-07-29 15:20:04'),(203,169,67,'หมู',2,120.00,NULL,'2025-07-29 15:20:04'),(204,170,68,'ไก่',1,50.00,NULL,'2025-07-30 14:35:17'),(205,171,68,'ไก่',2,100.00,NULL,'2025-07-30 15:24:45'),(206,172,68,'ไก่',1,50.00,NULL,'2025-07-30 15:27:37'),(207,173,68,'ไก่',1,50.00,NULL,'2025-07-30 15:27:44'),(208,174,68,'ไก่',1,50.00,NULL,'2025-07-30 16:13:09'),(209,175,68,'ไก่',1,50.00,NULL,'2025-07-30 16:16:58'),(210,176,68,'ไก่',1,50.00,NULL,'2025-07-30 16:17:31'),(211,177,68,'ไก่',1,50.00,NULL,'2025-07-30 16:17:47'),(212,178,68,'ไก่',1,50.00,NULL,'2025-07-30 16:17:57'),(213,179,68,'ไก่',1,50.00,NULL,'2025-07-30 16:18:06'),(214,180,68,'ไก่',1,50.00,NULL,'2025-07-30 16:18:14'),(215,181,68,'ไก่',1,50.00,NULL,'2025-07-30 16:18:21'),(216,182,68,'ไก่',1,50.00,NULL,'2025-07-30 16:18:29'),(217,183,68,'ไก่',1,50.00,NULL,'2025-07-30 16:19:36'),(218,184,68,'ไก่',1,50.00,NULL,'2025-07-30 16:37:52');
/*!40000 ALTER TABLE `order_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `orders`
--

DROP TABLE IF EXISTS `orders`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `orders` (
  `id` int NOT NULL AUTO_INCREMENT,
  `order_number` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `table_id` int DEFAULT NULL,
  `table_name` varchar(50) DEFAULT NULL,
  `area_name` varchar(100) DEFAULT NULL,
  `status` enum('pending','completed','cancelled') DEFAULT 'pending',
  `total_price` decimal(10,2) NOT NULL DEFAULT '0.00',
  `created_at` datetime DEFAULT NULL,
  `round_number` int DEFAULT '1',
  PRIMARY KEY (`id`),
  UNIQUE KEY `orders_unique` (`order_number`),
  KEY `table_id` (`table_id`),
  CONSTRAINT `orders_ibfk_1` FOREIGN KEY (`table_id`) REFERENCES `tables` (`id`) ON DELETE SET NULL ON UPDATE RESTRICT
) ENGINE=InnoDB AUTO_INCREMENT=185 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `orders`
--

LOCK TABLES `orders` WRITE;
/*!40000 ALTER TABLE `orders` DISABLE KEYS */;
INSERT INTO `orders` VALUES (163,'ORD29072501',119,'Z101','ZONE1','completed',0.00,'2025-07-29 15:05:47',33),(164,'ORD29072502',119,'Z101','ZONE1','completed',80.00,'2025-07-29 15:06:11',33),(165,'ORD29072503',119,'Z101','ZONE1','completed',0.00,'2025-07-29 15:07:34',34),(166,'ORD29072504',119,'Z101','ZONE1','completed',0.00,'2025-07-29 15:15:33',34),(167,'ORD29072505',119,'Z101','ZONE1','completed',80.00,'2025-07-29 15:16:28',35),(168,'ORD29072506',119,'Z101','ZONE1','completed',110.00,'2025-07-29 15:19:20',36),(169,'ORD29072507',119,'Z101','ZONE1','completed',220.00,'2025-07-29 15:20:04',37),(170,'ORD30072501',119,'Z101','ZONE1','cancelled',50.00,'2025-07-30 14:35:17',38),(171,'ORD30072502',119,'Z101','ZONE1','completed',100.00,'2025-07-30 15:24:45',39),(172,'ORD30072503',119,'Z101','ZONE1','completed',50.00,'2025-07-30 15:27:37',40),(173,'ORD30072504',119,'Z101','ZONE1','completed',50.00,'2025-07-30 15:27:44',40),(174,'ORD30072505',119,'Z101','ZONE1','completed',50.00,'2025-07-30 16:13:09',40),(175,'ORD30072506',119,'Z101','ZONE1','completed',50.00,'2025-07-30 16:16:58',40),(176,'ORD30072507',119,'Z101','ZONE1','completed',50.00,'2025-07-30 16:17:31',40),(177,'ORD30072508',119,'Z101','ZONE1','completed',50.00,'2025-07-30 16:17:47',40),(178,'ORD30072509',119,'Z101','ZONE1','completed',50.00,'2025-07-30 16:17:57',40),(179,'ORD30072510',119,'Z101','ZONE1','completed',50.00,'2025-07-30 16:18:06',40),(180,'ORD30072511',119,'Z101','ZONE1','cancelled',50.00,'2025-07-30 16:18:14',40),(181,'ORD30072512',119,'Z101','ZONE1','completed',50.00,'2025-07-30 16:18:21',40),(182,'ORD30072513',119,'Z101','ZONE1','cancelled',50.00,'2025-07-30 16:18:29',40),(183,'ORD30072514',119,'Z101','ZONE1','cancelled',50.00,'2025-07-30 16:19:36',40),(184,'ORD30072515',119,'Z101','ZONE1','completed',50.00,'2025-07-30 16:37:52',41);
/*!40000 ALTER TABLE `orders` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `roles`
--

DROP TABLE IF EXISTS `roles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `roles` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `roles`
--

LOCK TABLES `roles` WRITE;
/*!40000 ALTER TABLE `roles` DISABLE KEYS */;
INSERT INTO `roles` VALUES (1,'Admin'),(2,'Owner');
/*!40000 ALTER TABLE `roles` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `settings`
--

DROP TABLE IF EXISTS `settings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `settings` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `status` tinyint NOT NULL DEFAULT '0',
  `value` int DEFAULT NULL,
  `mode` varchar(50) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `settings_unique` (`name`)
) ENGINE=InnoDB AUTO_INCREMENT=253 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `settings`
--

LOCK TABLES `settings` WRITE;
/*!40000 ALTER TABLE `settings` DISABLE KEYS */;
INSERT INTO `settings` VALUES (1,'is_buffet_enabled',0,NULL,NULL),(2,'vat_percent',1,7,'include'),(4,'service_charge_percent',1,14,NULL),(5,'rounding_mode',1,NULL,'none');
/*!40000 ALTER TABLE `settings` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `tables`
--

DROP TABLE IF EXISTS `tables`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `tables` (
  `id` int NOT NULL AUTO_INCREMENT,
  `table_name` varchar(50) NOT NULL,
  `area_id` int NOT NULL,
  `status` tinyint(1) NOT NULL DEFAULT '0',
  `customer_count` int DEFAULT '0',
  `opened_at` datetime DEFAULT NULL,
  `current_round` int DEFAULT NULL,
  `order_token` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `area_id` (`area_id`),
  CONSTRAINT `tables_ibfk_1` FOREIGN KEY (`area_id`) REFERENCES `areas` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=144 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `tables`
--

LOCK TABLES `tables` WRITE;
/*!40000 ALTER TABLE `tables` DISABLE KEYS */;
INSERT INTO `tables` VALUES (99,'GD1',20,0,0,NULL,NULL,NULL),(100,'GD2',20,0,0,NULL,NULL,NULL),(101,'GD3',20,0,0,NULL,NULL,NULL),(102,'GD4',20,0,0,NULL,NULL,NULL),(103,'GD5',20,0,0,NULL,NULL,NULL),(119,'Z101',24,0,0,NULL,NULL,NULL),(120,'Z102',24,0,0,NULL,NULL,NULL),(121,'Z103',24,0,0,NULL,NULL,NULL),(122,'Z104',24,0,0,NULL,NULL,NULL),(123,'Z105',24,0,0,NULL,NULL,NULL);
/*!40000 ALTER TABLE `tables` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` int NOT NULL AUTO_INCREMENT,
  `username` varchar(100) NOT NULL,
  `name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `password` varchar(255) NOT NULL,
  `role_id` int NOT NULL,
  PRIMARY KEY (`id`),
  KEY `users_role_FK` (`role_id`),
  CONSTRAINT `users_role_FK` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`) ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'652020','Tonkla','31012550',1),(2,'652021','Bean','24052543',2);
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping routines for database 'pos'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2025-07-30 17:05:22
