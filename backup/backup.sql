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
  `total_price` decimal(10,2) NOT NULL DEFAULT '0.00',
  `status` enum('pending','completed') CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL DEFAULT 'pending',
  `created_at` datetime DEFAULT NULL,
  `close_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `bill_headers_users_FK` (`user_id`),
  KEY `bill_headers_tables_FK` (`table_id`),
  CONSTRAINT `bill_headers_tables_FK` FOREIGN KEY (`table_id`) REFERENCES `tables` (`id`) ON DELETE SET NULL ON UPDATE RESTRICT,
  CONSTRAINT `bill_headers_users_FK` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE RESTRICT
) ENGINE=InnoDB AUTO_INCREMENT=99 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `bill_headers`
--

LOCK TABLES `bill_headers` WRITE;
/*!40000 ALTER TABLE `bill_headers` DISABLE KEYS */;
INSERT INTO `bill_headers` VALUES (45,'BLL16072501',1,'652020','Tonkla',NULL,'T1','โซน1',0.00,'completed','2025-07-16 14:42:13','2025-07-16 14:42:20'),(46,'BLL16072502',1,'652020','Tonkla',NULL,'T1','โซน1',0.00,'completed','2025-07-16 14:52:44','2025-07-16 15:29:08'),(47,'BLL16072503',1,'652020','Tonkla',NULL,'T2','โซน1',0.00,'completed','2025-07-16 14:54:35','2025-07-16 14:54:43'),(48,'BLL16072504',1,'652020','Tonkla',NULL,'T1','โซน1',0.00,'completed','2025-07-16 15:55:31',NULL),(49,'BLL17072501',1,'652020','Tonkla',119,'Z101','ZONE1',0.00,'completed','2025-07-17 16:00:35','2025-07-17 17:22:25'),(50,'BLL17072502',1,'652020','Tonkla',119,'Z101','ZONE1',130.00,'completed','2025-07-17 17:46:14','2025-07-17 17:48:19'),(51,'BLL17072503',1,'652020','Tonkla',119,'Z101','ZONE1',0.00,'completed','2025-07-17 17:48:30','2025-07-17 17:48:50'),(52,'BLL17072504',1,'652020','Tonkla',120,'Z102','ZONE1',0.00,'completed','2025-07-17 17:48:32','2025-07-17 17:48:44'),(53,'BLL17072505',1,'652020','Tonkla',119,'Z101','ZONE1',0.00,'completed','2025-07-17 18:56:31','2025-07-17 22:32:46'),(54,'BLL17072506',1,'652020','Tonkla',120,'Z102','ZONE1',0.00,'completed','2025-07-17 22:25:50','2025-07-17 22:32:47'),(55,'BLL17072507',1,'652020','Tonkla',121,'Z103','ZONE1',0.00,'completed','2025-07-17 22:25:51','2025-07-17 22:32:49'),(56,'BLL17072508',1,'652020','Tonkla',122,'Z104','ZONE1',0.00,'completed','2025-07-17 22:25:53','2025-07-17 22:32:51'),(57,'BLL17072509',1,'652020','Tonkla',123,'Z105','ZONE1',0.00,'completed','2025-07-17 22:25:54','2025-07-17 22:32:53'),(58,'BLL17072510',1,'652020','Tonkla',99,'GD1','สวน',0.00,'completed','2025-07-17 22:25:56','2025-07-17 22:32:55'),(59,'BLL17072511',1,'652020','Tonkla',100,'GD2','สวน',0.00,'completed','2025-07-17 22:25:57','2025-07-17 22:32:57'),(60,'BLL17072512',1,'652020','Tonkla',101,'GD3','สวน',0.00,'completed','2025-07-17 22:26:04','2025-07-17 22:32:59'),(61,'BLL17072513',1,'652020','Tonkla',119,'Z101','ZONE1',50.00,'completed','2025-07-17 22:33:08','2025-07-17 22:36:50'),(62,'BLL17072514',1,'652020','Tonkla',120,'Z102','ZONE1',0.00,'completed','2025-07-17 22:36:44','2025-07-17 22:36:47'),(63,'BLL21072501',1,'652020','Tonkla',119,'Z101','ZONE1',130.00,'completed','2025-07-21 12:16:49','2025-07-21 12:19:01'),(64,'BLL21072502',1,'652020','Tonkla',120,'Z102','ZONE1',120.00,'completed','2025-07-21 16:58:48','2025-07-21 16:59:07'),(65,'BLL21072503',1,'652020','Tonkla',121,'Z103','ZONE1',50.00,'completed','2025-07-21 17:22:32','2025-07-21 17:22:47'),(66,'BLL22072501',1,'652020','Tonkla',119,'Z101','ZONE1',50.00,'completed','2025-07-22 11:57:32','2025-07-22 11:57:51'),(67,'BLL22072502',1,'652020','Tonkla',119,'Z101','ZONE1',0.00,'completed','2025-07-22 12:04:06','2025-07-22 12:04:14'),(68,'BLL22072503',1,'652020','Tonkla',119,'Z101','ZONE1',50.00,'completed','2025-07-22 13:10:12','2025-07-22 13:20:27'),(69,'BLL22072504',1,'652020','Tonkla',119,'Z101','ZONE1',0.00,'completed','2025-07-22 13:25:13','2025-07-22 13:25:23'),(70,'BLL22072505',1,'652020','Tonkla',119,'Z101','ZONE1',0.00,'completed','2025-07-22 13:25:32','2025-07-22 13:28:45'),(71,'BLL22072506',1,'652020','Tonkla',119,'Z101','ZONE1',0.00,'completed','2025-07-22 13:29:22','2025-07-22 13:29:24'),(72,'BLL22072507',1,'652020','Tonkla',119,'Z101','ZONE1',0.00,'completed','2025-07-22 13:29:37','2025-07-22 13:30:53'),(73,'BLL22072508',1,'652020','Tonkla',119,'Z101','ZONE1',130.00,'completed','2025-07-22 13:32:58','2025-07-22 13:35:02'),(74,'BLL22072509',1,'652020','Tonkla',122,'Z104','ZONE1',0.00,'completed','2025-07-22 18:47:34','2025-07-22 21:01:41'),(75,'BLL22072510',1,'652020','Tonkla',119,'Z101','ZONE1',50.00,'completed','2025-07-22 20:23:06','2025-07-22 20:27:35'),(76,'BLL22072511',1,'652020','Tonkla',119,'Z101','ZONE1',50.00,'completed','2025-07-22 20:27:38','2025-07-22 20:29:56'),(77,'BLL22072512',1,'652020','Tonkla',120,'Z102','ZONE1',0.00,'completed','2025-07-22 20:44:08','2025-07-22 20:44:47'),(78,'BLL22072513',1,'652020','Tonkla',119,'Z101','ZONE1',0.00,'completed','2025-07-22 20:44:49','2025-07-22 20:46:52'),(79,'BLL22072514',1,'652020','Tonkla',120,'Z102','ZONE1',0.00,'completed','2025-07-22 20:46:38','2025-07-22 20:46:54'),(80,'BLL22072515',1,'652020','Tonkla',119,'Z101','ZONE1',0.00,'completed','2025-07-22 20:46:56','2025-07-22 20:47:32'),(81,'BLL22072516',1,'652020','Tonkla',120,'Z102','ZONE1',0.00,'completed','2025-07-22 20:47:10','2025-07-22 20:47:22'),(82,'BLL22072517',1,'652020','Tonkla',120,'Z102','ZONE1',0.00,'completed','2025-07-22 20:47:36','2025-07-22 20:47:38'),(83,'BLL22072518',1,'652020','Tonkla',120,'Z102','ZONE1',0.00,'completed','2025-07-22 20:54:57','2025-07-22 20:55:46'),(84,'BLL22072519',1,'652020','Tonkla',119,'Z101','ZONE1',0.00,'completed','2025-07-22 20:55:25','2025-07-22 20:55:39'),(85,'BLL22072520',1,'652020','Tonkla',120,'Z102','ZONE1',50.00,'completed','2025-07-22 20:55:52','2025-07-22 20:56:41'),(86,'BLL22072521',1,'652020','Tonkla',119,'Z101','ZONE1',0.00,'completed','2025-07-22 20:56:53','2025-07-22 20:57:13'),(87,'BLL22072522',1,'652020','Tonkla',122,'Z104','ZONE1',0.00,'completed','2025-07-22 20:57:15','2025-07-22 21:01:41'),(88,'BLL22072523',1,'652020','Tonkla',120,'Z102','ZONE1',0.00,'completed','2025-07-22 20:57:32','2025-07-22 21:01:40'),(89,'BLL22072524',1,'652020','Tonkla',120,'Z102','ZONE1',0.00,'completed','2025-07-22 21:01:44','2025-07-22 21:02:27'),(90,'BLL22072525',1,'652020','Tonkla',120,'Z102','ZONE1',0.00,'completed','2025-07-22 21:02:42','2025-07-22 21:07:07'),(91,'BLL22072526',1,'652020','Tonkla',120,'Z102','ZONE1',0.00,'completed','2025-07-22 21:07:08','2025-07-22 21:08:11'),(92,'BLL22072527',1,'652020','Tonkla',119,'Z101','ZONE1',0.00,'completed','2025-07-22 21:07:57','2025-07-22 21:08:10'),(93,'BLL22072528',1,'652020','Tonkla',119,'Z101','ZONE1',50.00,'completed','2025-07-22 21:08:21','2025-07-22 21:09:23'),(94,'BLL22072529',1,'652020','Tonkla',120,'Z102','ZONE1',0.00,'completed','2025-07-22 21:09:05','2025-07-22 21:09:28'),(95,'BLL22072530',1,'652020','Tonkla',119,'Z101','ZONE1',0.00,'completed','2025-07-22 21:11:25','2025-07-22 23:34:46'),(96,'BLL23072501',1,'652020','Tonkla',119,'Z101','ZONE1',0.00,'completed','2025-07-23 00:00:33','2025-07-23 00:00:42'),(97,'BLL23072502',1,'652020','Tonkla',119,'Z101','ZONE1',0.00,'completed','2025-07-23 15:45:46','2025-07-23 15:45:53'),(98,'BLL23072503',1,'652020','Tonkla',119,'Z101','ZONE1',0.00,'completed','2025-07-23 16:50:31','2025-07-23 17:35:33');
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
) ENGINE=InnoDB AUTO_INCREMENT=115 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `bill_item_choices`
--

LOCK TABLES `bill_item_choices` WRITE;
/*!40000 ALTER TABLE `bill_item_choices` DISABLE KEYS */;
INSERT INTO `bill_item_choices` VALUES (88,45,67,'ปาปิก้า'),(89,45,68,'สาหร่าย'),(90,46,67,'ปาปิก้า'),(91,46,68,'สาหร่าย'),(92,47,66,'ชีส'),(93,47,68,'สาหร่าย'),(94,48,49,'ไข่เจียว'),(95,48,61,'ไก่'),(96,49,68,'สาหร่าย'),(97,50,66,'ชีส'),(98,50,68,'สาหร่าย'),(99,51,49,'ไข่เจียว'),(100,51,62,'กุ้ง'),(101,52,66,'ชีส'),(102,52,67,'ปาปิก้า'),(103,53,66,'ชีส'),(104,53,67,'ปาปิก้า'),(105,54,49,'ไข่เจียว'),(106,54,62,'กุ้ง'),(107,55,49,'ไข่เจียว'),(108,55,60,'หมู'),(109,60,49,'ไข่เจียว'),(110,60,62,'กุ้ง'),(111,62,66,'ชีส'),(112,62,68,'สาหร่าย'),(113,63,66,'ชีส'),(114,63,68,'สาหร่าย');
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
) ENGINE=InnoDB AUTO_INCREMENT=66 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `bill_items`
--

LOCK TABLES `bill_items` WRITE;
/*!40000 ALTER TABLE `bill_items` DISABLE KEYS */;
INSERT INTO `bill_items` VALUES (45,48,44,'ไก่1',1,50.00,NULL),(46,49,44,'ไก่1',1,50.00,NULL),(47,49,44,'ไก่1',4,200.00,NULL),(48,49,42,'กะเพรา',2,140.00,NULL),(49,49,44,'ไก่1',4,200.00,NULL),(50,50,44,'ไก่1',1,50.00,NULL),(51,50,42,'กะเพรา',1,80.00,NULL),(52,61,44,'ไก่1',1,50.00,NULL),(53,63,44,'ไก่',1,50.00,NULL),(54,63,42,'กะเพรา',1,80.00,NULL),(55,64,42,'กะเพรา',1,70.00,NULL),(56,64,44,'ไก่',1,50.00,NULL),(57,65,NULL,'หมู',1,50.00,NULL),(58,66,NULL,'หมู',1,50.00,NULL),(59,68,44,'ไก่',1,50.00,NULL),(60,73,42,'กะเพรา',1,80.00,NULL),(61,73,44,'ไก่',1,50.00,NULL),(62,75,44,'ไก่',1,50.00,NULL),(63,76,44,'ไก่',1,50.00,NULL),(64,85,44,'ไก่',1,50.00,NULL),(65,93,44,'ไก่',1,50.00,NULL);
/*!40000 ALTER TABLE `bill_items` ENABLE KEYS */;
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
) ENGINE=InnoDB AUTO_INCREMENT=246 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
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
) ENGINE=InnoDB AUTO_INCREMENT=430 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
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
) ENGINE=InnoDB AUTO_INCREMENT=36 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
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
) ENGINE=InnoDB AUTO_INCREMENT=101 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `choices`
--

LOCK TABLES `choices` WRITE;
/*!40000 ALTER TABLE `choices` DISABLE KEYS */;
INSERT INTO `choices` VALUES (48,19,'ไข่ดาว','add',10.00,1),(49,19,'ไข่เจียว','add',10.00,1),(60,22,'หมู','default',0.00,1),(61,22,'ไก่','default',0.00,1),(62,22,'กุ้ง','add',10.00,1),(66,26,'ชีส','default',0.00,1),(67,26,'ปาปิก้า','default',0.00,1),(68,26,'สาหร่าย','default',0.00,1);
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
) ENGINE=InnoDB AUTO_INCREMENT=31 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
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
) ENGINE=InnoDB AUTO_INCREMENT=68 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `menu_choice_groups`
--

LOCK TABLES `menu_choice_groups` WRITE;
/*!40000 ALTER TABLE `menu_choice_groups` DISABLE KEYS */;
INSERT INTO `menu_choice_groups` VALUES (56,42,19),(57,42,22),(64,44,26);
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
) ENGINE=InnoDB AUTO_INCREMENT=62 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `menus`
--

LOCK TABLES `menus` WRITE;
/*!40000 ALTER TABLE `menus` DISABLE KEYS */;
INSERT INTO `menus` VALUES (42,'กะเพรา','',60.00,27,'01-1751534512009.jpg',1),(44,'ไก่','',50.00,28,NULL,1);
/*!40000 ALTER TABLE `menus` ENABLE KEYS */;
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
) ENGINE=InnoDB AUTO_INCREMENT=111 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `order_item_choices`
--

LOCK TABLES `order_item_choices` WRITE;
/*!40000 ALTER TABLE `order_item_choices` DISABLE KEYS */;
INSERT INTO `order_item_choices` VALUES (66,113,67,'ปาปิก้า'),(67,113,68,'สาหร่าย'),(68,114,66,'ชีส'),(69,114,68,'สาหร่าย'),(70,115,66,'ชีส'),(71,115,68,'สาหร่าย'),(72,116,49,'ไข่เจียว'),(73,116,61,'ไก่'),(74,117,66,'ชีส'),(75,117,68,'สาหร่าย'),(76,118,66,'ชีส'),(77,118,68,'สาหร่าย'),(78,119,68,'สาหร่าย'),(79,120,49,'ไข่เจียว'),(80,120,61,'ไก่'),(81,121,49,'ไข่เจียว'),(82,121,62,'กุ้ง'),(83,122,66,'ชีส'),(84,122,68,'สาหร่าย'),(85,123,49,'ไข่เจียว'),(86,123,60,'หมู'),(87,124,68,'สาหร่าย'),(88,125,68,'สาหร่าย'),(89,126,68,'สาหร่าย'),(90,127,68,'สาหร่าย'),(91,128,66,'ชีส'),(92,128,68,'สาหร่าย'),(93,129,49,'ไข่เจียว'),(94,129,62,'กุ้ง'),(95,130,66,'ชีส'),(96,130,67,'ปาปิก้า'),(97,131,66,'ชีส'),(98,131,67,'ปาปิก้า'),(99,132,49,'ไข่เจียว'),(100,132,62,'กุ้ง'),(101,133,49,'ไข่เจียว'),(102,133,60,'หมู'),(103,142,49,'ไข่เจียว'),(104,142,62,'กุ้ง'),(105,143,66,'ชีส'),(106,143,68,'สาหร่าย'),(107,144,66,'ชีส'),(108,144,68,'สาหร่าย'),(109,145,66,'ชีส'),(110,145,68,'สาหร่าย');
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
) ENGINE=InnoDB AUTO_INCREMENT=148 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `order_items`
--

LOCK TABLES `order_items` WRITE;
/*!40000 ALTER TABLE `order_items` DISABLE KEYS */;
INSERT INTO `order_items` VALUES (113,94,44,'ไก่1',1,50.00,NULL,'2025-07-17 16:10:36'),(114,95,44,'ไก่1',1,50.00,NULL,'2025-07-17 16:10:46'),(115,96,44,'ไก่1',1,50.00,NULL,'2025-07-17 16:34:34'),(116,97,42,'กะเพรา',1,70.00,NULL,'2025-07-17 16:37:21'),(117,98,44,'ไก่1',1,50.00,NULL,'2025-07-17 16:37:28'),(118,99,44,'ไก่1',1,50.00,NULL,'2025-07-17 16:37:54'),(119,100,44,'ไก่1',1,50.00,NULL,'2025-07-17 16:39:13'),(120,101,42,'กะเพรา',1,70.00,NULL,'2025-07-17 16:47:03'),(121,102,42,'กะเพรา',1,80.00,NULL,'2025-07-17 16:47:54'),(122,103,44,'ไก่1',1,50.00,NULL,'2025-07-17 16:50:15'),(123,104,42,'กะเพรา',1,70.00,NULL,'2025-07-17 16:51:27'),(124,105,44,'ไก่1',1,50.00,NULL,'2025-07-17 17:12:17'),(125,106,44,'ไก่1',1,50.00,NULL,'2025-07-17 17:15:03'),(126,107,44,'ไก่1',1,50.00,NULL,'2025-07-17 17:16:05'),(127,108,44,'ไก่1',1,50.00,NULL,'2025-07-17 17:19:50'),(128,109,44,'ไก่1',1,50.00,NULL,'2025-07-17 17:46:26'),(129,110,42,'กะเพรา',1,80.00,NULL,'2025-07-17 17:46:45'),(130,111,44,'ไก่1',1,50.00,NULL,'2025-07-17 22:33:14'),(131,112,44,'ไก่',1,50.00,NULL,'2025-07-21 12:17:29'),(132,112,42,'กะเพรา',1,80.00,NULL,'2025-07-21 12:17:29'),(133,113,42,'กะเพรา',1,70.00,NULL,'2025-07-21 16:58:58'),(134,113,44,'ไก่',1,50.00,NULL,'2025-07-21 16:58:58'),(135,114,NULL,'หมู',1,50.00,NULL,'2025-07-21 17:22:37'),(136,115,NULL,'หมู',1,50.00,NULL,'2025-07-22 11:57:37'),(137,116,44,'ไก่',1,50.00,NULL,'2025-07-22 13:10:22'),(138,117,44,'ไก่',1,50.00,NULL,'2025-07-22 13:20:18'),(139,118,44,'ไก่',1,50.00,NULL,'2025-07-22 13:25:56'),(140,119,44,'ไก่',1,50.00,NULL,'2025-07-22 13:29:42'),(141,120,44,'ไก่',1,50.00,NULL,'2025-07-22 13:34:29'),(142,121,42,'กะเพรา',1,80.00,NULL,'2025-07-22 13:34:44'),(143,122,44,'ไก่',1,50.00,NULL,'2025-07-22 18:47:43'),(144,123,44,'ไก่',1,50.00,NULL,'2025-07-22 20:23:13'),(145,124,44,'ไก่',1,50.00,NULL,'2025-07-22 20:27:49'),(146,125,44,'ไก่',1,50.00,NULL,'2025-07-22 20:56:01'),(147,126,44,'ไก่',1,50.00,NULL,'2025-07-22 21:08:27');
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
) ENGINE=InnoDB AUTO_INCREMENT=127 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `orders`
--

LOCK TABLES `orders` WRITE;
/*!40000 ALTER TABLE `orders` DISABLE KEYS */;
INSERT INTO `orders` VALUES (94,'ORD17072501',119,'Z101','ZONE1','completed',50.00,'2025-07-17 16:10:36',1),(95,'ORD17072502',119,'Z101','ZONE1','cancelled',50.00,'2025-07-17 16:10:46',1),(96,'ORD17072503',119,'Z101','ZONE1','completed',50.00,'2025-07-17 16:34:34',1),(97,'ORD17072504',119,'Z101','ZONE1','completed',70.00,'2025-07-17 16:37:21',1),(98,'ORD17072505',119,'Z101','ZONE1','completed',50.00,'2025-07-17 16:37:28',1),(99,'ORD17072506',119,'Z101','ZONE1','completed',50.00,'2025-07-17 16:37:54',1),(100,'ORD17072507',119,'Z101','ZONE1','completed',50.00,'2025-07-17 16:39:13',1),(101,'ORD17072508',119,'Z101','ZONE1','completed',70.00,'2025-07-17 16:47:03',1),(102,'ORD17072509',119,'Z101','ZONE1','cancelled',80.00,'2025-07-17 16:47:54',1),(103,'ORD17072510',119,'Z101','ZONE1','completed',50.00,'2025-07-17 16:50:15',1),(104,'ORD17072511',119,'Z101','ZONE1','cancelled',70.00,'2025-07-17 16:51:27',1),(105,'ORD17072512',119,'Z101','ZONE1','completed',50.00,'2025-07-17 17:12:17',1),(106,'ORD17072513',119,'Z101','ZONE1','completed',50.00,'2025-07-17 17:15:03',1),(107,'ORD17072514',119,'Z101','ZONE1','completed',50.00,'2025-07-17 17:16:05',1),(108,'ORD17072515',119,'Z101','ZONE1','cancelled',50.00,'2025-07-17 17:19:50',1),(109,'ORD17072516',119,'Z101','ZONE1','completed',50.00,'2025-07-17 17:46:26',2),(110,'ORD17072517',119,'Z101','ZONE1','completed',80.00,'2025-07-17 17:46:45',2),(111,'ORD17072518',119,'Z101','ZONE1','completed',50.00,'2025-07-17 22:33:14',3),(112,'ORD21072501',119,'Z101','ZONE1','completed',130.00,'2025-07-21 12:17:29',4),(113,'ORD21072502',120,'Z102','ZONE1','completed',120.00,'2025-07-21 16:58:58',1),(114,'ORD21072503',121,'Z103','ZONE1','completed',50.00,'2025-07-21 17:22:37',1),(115,'ORD22072501',119,'Z101','ZONE1','completed',50.00,'2025-07-22 11:57:37',5),(116,'ORD22072502',119,'Z101','ZONE1','completed',50.00,'2025-07-22 13:10:22',6),(117,'ORD22072503',119,'Z101','ZONE1','cancelled',50.00,'2025-07-22 13:20:18',6),(118,'ORD22072504',119,'Z101','ZONE1','cancelled',50.00,'2025-07-22 13:25:56',7),(119,'ORD22072505',119,'Z101','ZONE1','cancelled',50.00,'2025-07-22 13:29:42',8),(120,'ORD22072506',119,'Z101','ZONE1','completed',50.00,'2025-07-22 13:34:29',9),(121,'ORD22072507',119,'Z101','ZONE1','completed',80.00,'2025-07-22 13:34:44',9),(122,'ORD22072508',119,'Z101',NULL,'completed',50.00,'2025-07-22 18:47:43',1),(123,'ORD22072509',119,'Z101','ZONE1','completed',50.00,'2025-07-22 20:23:13',2),(124,'ORD22072510',119,'Z101','ZONE1','completed',50.00,'2025-07-22 20:27:49',2),(125,'ORD22072511',120,'Z102','ZONE1','completed',50.00,'2025-07-22 20:56:01',10),(126,'ORD22072512',119,'Z101','ZONE1','completed',50.00,'2025-07-22 21:08:27',11);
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

-- Dump completed on 2025-07-23 18:02:57
