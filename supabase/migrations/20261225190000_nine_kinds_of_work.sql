-- The nine kinds of work the owner approved, in the order the site shows them. The names match assets/js/crafts.js.
update private.settings set categories = array['Product', 'Design', 'Code', 'Writing', 'Testing', 'Research', 'Data', 'Marketing', 'Community'] where only_row;
