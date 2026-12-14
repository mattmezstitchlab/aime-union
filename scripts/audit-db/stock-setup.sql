INSERT INTO union_stock_lab.resource(owner_id,title,modes) VALUES('owner','One saxophone',ARRAY['sell','rent','lend','donate','repair','share']),('owner','Two lights',ARRAY['sell','rent','lend']);
INSERT INTO union_stock_lab.unit(resource_id) VALUES(1),(2),(2);
