describe('limas model', function() {

	
	it('should check if an object is filtered due to is date filter', function() {
		
		var object = {date: Date.parse('2016-04-13').getTime()}
		
		var result = checkDateFilter(object, 'date', Date.parse('2016-04-12'))
		expect(result).toBe(false)
		
	})

	it('should check if an object is NOT filtered due to is date filter - dates are equal', function() {
		
		var object = {date: Date.parse('2016-04-12').getTime()}
		
		var result = checkDateFilter(object, 'date', Date.parse('2016-04-12'))
		expect(result).toBe(true)
		
	})
	
	it('should check if an object is NOT filtered due to is date filter - object date is smaller', function() {
		
		var object = {date: Date.parse('2016-03-12').getTime()}
		
		var result = checkDateFilter(object, 'date', Date.parse('2016-04-12'))
		expect(result).toBe(true)
		
	})
	
	it('should check if an object is not filtered due to is word filter', function() {
		
		var object = {word: 'Hello'}
		
		var result = checkWordFilter(object, 'word', 'hel')
		expect(result).toBe(true)

		var result = checkWordFilter(object, 'word', 'hello')
		expect(result).toBe(true)

		var result = checkWordFilter(object, 'word', 'lo')
		expect(result).toBe(true)
		
	})
	
	it('should check if an object is filtered due to is word filter', function() {
		
		var object = {word: 'Hello'}
		
		var result = checkWordFilter(object, 'word', 'x')
		expect(result).toBe(false)
		
	})	
	
	
	
});